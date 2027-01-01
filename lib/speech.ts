"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechPart = { text: string; lang: "hi-IN" | "en-IN" };

/**
 * Web Speech API wrapper. Available voices vary a lot by device and browser: many desktops have no Hindi
 * voice at all (the browser then falls back to a default voice that may read Devanagari poorly or stay silent),
 * so we expose `hasHindiVoice` for the UI to hint about it.
 */
export function useSpeech() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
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
    setSpeaking(false);
  }, []);

  const speak = useCallback((parts: SpeechPart[]) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const mine = ++token.current;
    const queue = parts.filter((p) => p.text.trim());
    if (!queue.length) return;
    const voices = synth.getVoices();
    setSpeaking(true);
    queue.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part.text);
      u.lang = part.lang;
      u.voice = voices.find((v) => v.lang.replace("_", "-").toLowerCase() === part.lang.toLowerCase()) ?? null;
      u.rate = 0.92;
      const done = () => {
        if (token.current === mine && i === queue.length - 1) setSpeaking(false);
      };
      u.onend = done;
      u.onerror = done;
      synth.speak(u);
    });
  }, []);

  return { supported, speaking, hasHindiVoice, speak, stop };
}
