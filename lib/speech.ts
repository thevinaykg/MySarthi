"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pulseMouth, setMouthMode } from "./mouth";
import { neuralReady, speakNeural, stopNeural } from "./neuralVoice";

export type SpeechPart = { text: string; lang: "hi-IN" | "en-IN" };

/* ---- shared "is Krishna speaking" flag, so the mouth, aura and music ducking all follow one source ---- */
let activeSpeech = false;
const subs = new Set<() => void>();
const setActive = (v: boolean) => {
  if (activeSpeech === v) return;
  activeSpeech = v;
  subs.forEach((s) => s());
};
export const useSpeechActivity = () =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => subs.delete(l);
    },
    () => activeSpeech,
    () => false,
  );

/**
 * Picks the least robotic voice the device offers. Neural/"natural" voices (Microsoft Online, Google, Apple
 * Enhanced/Premium) sound far more human than the default compact ones; among those we lean towards calm male voices.
 */
function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const want = lang.toLowerCase();
  const base = want.slice(0, 2);
  const score = (v: SpeechSynthesisVoice) => {
    const vl = v.lang.replace("_", "-").toLowerCase();
    if (!vl.startsWith(base)) return -1;
    let s = vl === want ? 3 : 1;
    const n = v.name.toLowerCase();
    if (/natural|neural|online|enhanced|premium|siri/.test(n)) s += 6;
    if (/google/.test(n)) s += 3;
    if (/madhur|hemant|prabhat|ryan|guy|davis|daniel|george|rishi|aaron|male/.test(n) && !/female/.test(n)) s += 4;
    if (/compact|espeak/.test(n)) s -= 3;
    if (v.localService === false) s += 1;
    return s;
  };
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const sc = score(v);
    if (sc > bestScore) {
      best = v;
      bestScore = sc;
    }
  }
  return best;
}

/**
 * Web Speech wrapper (the fallback engine). Voices vary a lot by device: many desktops have no Hindi voice, so we
 * expose `hasHindiVoice` for the UI to hint about it. Speech is slowed and pitched down a touch for a calmer,
 * Krishna-like delivery. Browsers give no access to this audio, so lip-sync uses the synthetic rhythm in mouth.ts.
 */
export function useSpeech() {
  const [supported, setSupported] = useState(false);
  const speaking = useSpeechActivity();
  const [hasHindiVoice, setHasHindiVoice] = useState(true);
  const token = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const check = () => {
      setSupported(true);
      const voices = synth.getVoices();
      // Voices load asynchronously; an empty list means "not known yet", so don't warn.
      setHasHindiVoice(voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith("hi")));
    };
    check();
    synth.addEventListener("voiceschanged", check);
    return () => {
      synth.removeEventListener("voiceschanged", check);
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    token.current++;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    stopNeural();
    setMouthMode("off");
    setActive(false);
  }, []);

  const speak = useCallback(async (parts: SpeechPart[]) => {
    const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
    const queue = parts.filter((p) => p.text.trim());
    if (!queue.length) return;
    synth?.cancel();
    stopNeural();
    const mine = ++token.current;
    const alive = () => token.current === mine;
    setActive(true);

    // Speaks one part with the device voice; resolves when it ends. Lip-sync here is the synthetic rhythm.
    const webSpeech = (part: SpeechPart) =>
      new Promise<void>((resolve) => {
        if (!synth) return resolve();
        setMouthMode("synthetic");
        const u = new SpeechSynthesisUtterance(part.text);
        u.lang = part.lang;
        u.voice = pickVoice(synth.getVoices(), part.lang);
        u.rate = part.lang === "hi-IN" ? 0.8 : 0.85;
        u.pitch = 0.85;
        u.onboundary = () => pulseMouth();
        u.onend = () => resolve();
        u.onerror = () => resolve();
        synth.speak(u);
      });

    for (const part of queue) {
      if (!alive()) return;
      if (part.lang === "en-IN" && neuralReady()) {
        try {
          setMouthMode("engine"); // true amplitude lip-sync from the analyser
          await speakNeural(part.text, alive);
        } catch {
          if (alive()) await webSpeech(part); // model failed: fall back to the device voice
        }
      } else {
        await webSpeech(part);
      }
    }
    if (alive()) {
      setMouthMode("off");
      setActive(false);
    }
  }, []);

  return { supported, speaking, hasHindiVoice, speak, stop };
}
