import data from "@/data/verses.json";
import type { Verse } from "@/types/verse";
import { chapters } from "./chapters";

export const verses = data as Verse[];

export const getVerse = (id: string) => verses.find((v) => v.id === id);
export const getChapter = (n: number) => chapters.find((c) => c.number === n);
export const versesByChapter = (n: number) => verses.filter((v) => v.chapter === n);

/** Deterministic verse for a given date, so everyone sees the same Daily Darshan. */
export function verseOfTheDay(date = new Date()): Verse {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return verses[day % verses.length];
}
