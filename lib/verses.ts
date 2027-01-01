import type { Verse } from "@/types/verse";
import { chapters } from "./chapters";

/**
 * Verses live in one JSON file per chapter (data/verses/NN.json) and are loaded with a dynamic
 * import, so the client only downloads the chapters it actually shows (~70 KB each, not the whole Gita).
 */
const loaders = Object.fromEntries(
  chapters.map((c) => [c.number, () => import(`@/data/verses/${String(c.number).padStart(2, "0")}.json`)]),
) as Record<number, () => Promise<{ default: unknown }>>;

export const TOTAL_VERSES = chapters.reduce((n, c) => n + c.verseCount, 0);

export type VerseRef = { chapter: number; verse: number };

export const getChapter = (n: number) => chapters.find((c) => c.number === n);

export async function versesByChapter(n: number): Promise<Verse[]> {
  const load = loaders[n];
  return load ? ((await load()).default as Verse[]) : [];
}

export async function getVerse(chapter: number, verse: number): Promise<Verse | undefined> {
  return (await versesByChapter(chapter)).find((v) => v.verse === verse);
}

/** Map a 0-based position in the whole Gita (0..TOTAL_VERSES-1) to a chapter and verse. */
export function refAt(index: number): VerseRef {
  let i = ((index % TOTAL_VERSES) + TOTAL_VERSES) % TOTAL_VERSES;
  for (const c of chapters) {
    if (i < c.verseCount) return { chapter: c.number, verse: i + 1 };
    i -= c.verseCount;
  }
  return { chapter: 1, verse: 1 };
}

/** Deterministic verse for a given date, so everyone sees the same Daily Darshan. */
export function verseRefOfTheDay(date = new Date()): VerseRef {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return refAt(day);
}

export async function verseOfTheDay(date = new Date()): Promise<Verse> {
  const { chapter, verse } = verseRefOfTheDay(date);
  return (await getVerse(chapter, verse))!;
}

/** A random verse (not the one with `excludeId`). Client-side use only. */
export async function randomVerse(excludeId?: string): Promise<Verse> {
  for (;;) {
    const { chapter, verse } = refAt(Math.floor(Math.random() * TOTAL_VERSES));
    const v = await getVerse(chapter, verse);
    if (v && v.id !== excludeId) return v;
  }
}
