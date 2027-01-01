"use client";

import { useSyncExternalStore } from "react";
import { useSpeechActivity } from "./speech";

/** A short "energy" burst (e.g. after Seek Guidance) that speeds up and brightens the hero mandala. */
let pulsing = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();

export function pulseAmbient(ms = 2800) {
  pulsing = true;
  subs.forEach((s) => s());
  clearTimeout(timer);
  timer = setTimeout(() => {
    pulsing = false;
    subs.forEach((s) => s());
  }, ms);
}

const usePulse = () =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => subs.delete(l);
    },
    () => pulsing,
    () => false,
  );

/** True while Krishna is speaking or a guidance pulse is running. */
export const useAmbientEnergy = () => {
  const speaking = useSpeechActivity();
  const pulse = usePulse();
  return { energized: speaking || pulse, speaking };
};
