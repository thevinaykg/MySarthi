"use client";

import { useSyncExternalStore } from "react";
import { getEngine, unlockAudio } from "./audioEngine";

/**
 * Optional natural English voice: Kokoro-82M (Apache-2.0) running fully in the browser via kokoro-js.
 * The ~90 MB model is downloaded once, on request, and cached by the browser. kokoro-js has no Hindi support,
 * so Hindi stays on the device voice. Audio goes through the Web Audio graph, which is what enables true lip-sync.
 */
export type NeuralStatus = "off" | "loading" | "ready" | "error";
type State = { status: NeuralStatus; progress: number; enabled: boolean };

const KEY = "mysarthi.neural";
const VOICE = "bm_george"; // calm British male
let state: State = { status: "off", progress: 0, enabled: false };
let hydrated = false;
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((s) => s());
};
const snap = () => {
  if (!hydrated && typeof window !== "undefined") {
    hydrated = true;
    try {
      if (localStorage.getItem(KEY) === "1") state = { ...state, enabled: true };
    } catch {}
  }
  return state;
};
const SERVER: State = { status: "off", progress: 0, enabled: false };
export const useNeural = () =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => subs.delete(l);
    },
    snap,
    () => SERVER,
  );

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let model: Promise<any> | null = null;

export function loadNeural() {
  if (model) return model;
  set({ status: "loading", progress: 0 });
  model = import("kokoro-js")
    .then(({ KokoroTTS }) =>
      KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
        dtype: "q8",
        device: "wasm",
        progress_callback: (p: { status?: string; progress?: number }) => {
          if (p.status === "progress" && typeof p.progress === "number") set({ progress: Math.round(p.progress) });
        },
      }),
    )
    .then((m) => {
      set({ status: "ready", progress: 100 });
      return m;
    })
    .catch((e) => {
      model = null;
      set({ status: "error" });
      throw e;
    });
  return model;
}

export async function setNeuralEnabled(enabled: boolean) {
  snap();
  set({ enabled });
  try {
    localStorage.setItem(KEY, enabled ? "1" : "0");
  } catch {}
  if (enabled) await loadNeural().catch(() => {});
}

export const neuralReady = () => snap().enabled && state.status === "ready";

/** Split into sentence-sized chunks: Kokoro handles roughly 500 tokens per call. */
const chunks = (text: string) =>
  (text.match(/[^.!?;:—]+[.!?;:—]?/g) ?? [text]).map((s) => s.trim()).filter(Boolean);

let current: AudioBufferSourceNode | null = null;

export function stopNeural() {
  try {
    current?.stop();
  } catch {}
  current = null;
}

/** Speaks English through the audio graph. Resolves when done; `alive()` lets the caller cancel between chunks. */
export async function speakNeural(text: string, alive: () => boolean) {
  const tts = await loadNeural();
  const e = await unlockAudio();
  if (!e || !getEngine()) return;
  for (const piece of chunks(text)) {
    if (!alive()) return;
    const out = await tts.generate(piece, { voice: VOICE, speed: 0.9 });
    if (!alive()) return;
    const buf = e.ctx.createBuffer(1, out.audio.length, out.sampling_rate);
    buf.copyToChannel(out.audio, 0);
    await new Promise<void>((resolve) => {
      const src = e.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(e.voiceBus);
      src.onended = () => resolve();
      current = src;
      src.start();
    });
  }
}
