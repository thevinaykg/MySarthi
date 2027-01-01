"use client";

import { voiceLevel } from "./audioEngine";

/**
 * How open Krishna's mouth should be right now (0 closed .. 1 wide).
 *
 * - `engine` mode: the real voice goes through our Web Audio graph, so we read its loudness (true lip-sync).
 * - `synthetic` mode: the browser's built-in speech synthesis cannot be analysed at all, so we fake a natural
 *   syllable rhythm, nudged by word-boundary events when the browser provides them.
 */
type Mode = "off" | "engine" | "synthetic";
let mode: Mode = "off";
let lastBoundary = -1;
let smooth = 0;

export const setMouthMode = (m: Mode) => {
  mode = m;
  if (m === "off") smooth = 0;
};
export const pulseMouth = () => {
  lastBoundary = performance.now();
};

export function mouthLevel(now = performance.now()): number {
  let target = 0;
  if (mode === "engine") {
    target = voiceLevel();
    // Silence between words closes the mouth; tiny noise floor is ignored.
    target = target < 0.04 ? 0 : Math.min(1, target * 1.4);
  } else if (mode === "synthetic") {
    const t = now / 1000;
    const syll = Math.abs(Math.sin(t * 9.5)) * (0.55 + 0.45 * Math.abs(Math.sin(t * 2.3 + 1)));
    const kick = Math.max(0, 1 - (now - lastBoundary) / 160) * 0.35;
    const gap = Math.sin(t * 1.3) > 0.92 ? 0.15 : 1; // occasional breath between phrases
    target = Math.min(1, (syll * 0.8 + kick) * gap);
  }
  // Attack fast, release slower: reads as a jaw, not a flicker.
  smooth += (target - smooth) * (target > smooth ? 0.5 : 0.22);
  return smooth;
}
