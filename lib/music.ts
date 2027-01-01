"use client";

import { useSyncExternalStore } from "react";
import { getEngine, unlockAudio } from "./audioEngine";
import { Lofi } from "./lofi";

type State = { on: boolean; volume: number };
const KEY = "mysarthi.music";
const DEFAULT: State = { on: true, volume: 0.35 };

let state: State = DEFAULT;
let hydrated = false;
let lofi: Lofi | null = null;
let ducked = false;
const listeners = new Set<() => void>();

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT, ...JSON.parse(raw) };
  } catch {}
}

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((l) => l());
}

function applyGain() {
  const e = getEngine();
  if (!e) return;
  // Music sits under the voice while Krishna speaks.
  const target = state.on ? state.volume * 0.6 * (ducked ? 0.35 : 1) : 0;
  e.musicBus.gain.setTargetAtTime(target, e.ctx.currentTime, 0.25);
}

/** Starts (or stops) the synth to match the settings. Must run inside a user gesture the first time. */
export async function syncMusic() {
  load();
  if (!state.on) {
    applyGain();
    lofi?.stop();
    lofi = null;
    return;
  }
  const e = await unlockAudio();
  if (!e) return;
  if (!lofi) lofi = new Lofi(e.ctx, e.musicBus);
  lofi.start();
  applyGain();
}

export const setMusicOn = (on: boolean) => {
  load();
  state = { ...state, on };
  emit();
  return syncMusic();
};
export const setMusicVolume = (volume: number) => {
  load();
  state = { ...state, volume, on: volume > 0 ? true : state.on };
  emit();
  return syncMusic();
};
export const duckMusic = (d: boolean) => {
  ducked = d;
  applyGain();
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => {
  load();
  return state;
};
export const useMusic = () => useSyncExternalStore(subscribe, snapshot, () => DEFAULT);
