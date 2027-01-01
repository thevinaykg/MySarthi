"use client";

/**
 * One shared AudioContext for the whole app.
 *
 *   voice source ─► voiceBus ─► analyser ─┐
 *                                         ├─► master ─► speakers
 *   lofi music ──► musicBus ──────────────┘
 *
 * The analyser sits on the voice bus only, so Krishna's mouth follows his voice and never the music.
 * Browsers only allow audio after a user gesture; `getEngine()` must be called from one (or resumed in one).
 */
export type Engine = {
  ctx: AudioContext;
  voiceBus: GainNode;
  musicBus: GainNode;
  analyser: AnalyserNode;
};

let engine: Engine | null = null;
let samples: Uint8Array<ArrayBuffer> | null = null;

export function getEngine(): Engine | null {
  if (typeof window === "undefined") return null;
  if (engine) return engine;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const voiceBus = ctx.createGain();
  const musicBus = ctx.createGain();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.5;
  voiceBus.connect(analyser);
  analyser.connect(master);
  musicBus.connect(master);
  engine = { ctx, voiceBus, musicBus, analyser };
  samples = new Uint8Array(analyser.fftSize);
  return engine;
}

/** Call from a click/tap handler so iOS and Chrome let the audio start. */
export async function unlockAudio() {
  const e = getEngine();
  if (e && e.ctx.state !== "running") await e.ctx.resume().catch(() => {});
  return e;
}

/** Loudness of Krishna's voice right now, 0..1. Returns 0 when nothing is playing through the engine. */
export function voiceLevel(): number {
  if (!engine || !samples) return 0;
  engine.analyser.getByteTimeDomainData(samples);
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = (samples[i] - 128) / 128;
    sum += v * v;
  }
  const rms = Math.sqrt(sum / samples.length);
  return Math.min(1, rms * 5);
}
