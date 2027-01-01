import { versesByChapter, randomVerse } from "@/lib/verses";
import type { Verse } from "@/types/verse";

export type WordMode = "sanskrit" | "hindi";

export type BlankRound = {
  verse: Verse;
  mode: WordMode;
  /** Text before, the hidden word, text after. */
  before: string;
  after: string;
  answer: string;
  options: string[];
};

const STRIP = /^[\s"'“”‘’()\-–—.,;:!?।॥|\d०-९]+|[\s"'“”‘’()\-–—.,;:!?।॥|\d०-९]+$/g;
const clean = (w: string) => w.replace(STRIP, "");
const len = (w: string) => Array.from(w).length;

function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The line to quiz on: the first half-verse in Sanskrit, or the first sentence of the Hindi meaning. */
function lineFor(verse: Verse, mode: WordMode): string {
  if (mode === "sanskrit") {
    const lines = verse.sanskrit.split("\n").map((l) => l.trim()).filter(Boolean);
    let line = lines[0] ?? "";
    if (line.split(/\s+/).length < 5 && lines[1]) line = `${line} ${lines[1]}`;
    return line;
  }
  return verse.hindi.split(/(?<=[।.])\s/)[0] ?? verse.hindi;
}

const usable = (w: string) => len(w) >= 4 && len(w) <= 14;

/** Builds one "complete the verse" round, or null when the verse has no word worth hiding. */
async function tryRound(mode: WordMode): Promise<BlankRound | null> {
  const verse = await randomVerse();
  const line = lineFor(verse, mode);
  const tokens = line.split(/\s+/).filter(Boolean);
  const candidates = tokens.map((t, i) => ({ i, w: clean(t) })).filter((x) => usable(x.w));
  if (tokens.length < 4 || candidates.length === 0) return null;

  const target = candidates[Math.floor(Math.random() * candidates.length)];
  const token = tokens[target.i];
  const start = token.indexOf(target.w);
  const before = [...tokens.slice(0, target.i), token.slice(0, start)].join(" ").trimEnd();
  const after = [token.slice(start + target.w.length), ...tokens.slice(target.i + 1)].join(" ").trimStart();

  // Distractors: real words from two other random chapters, of similar length.
  const pool = new Set<string>();
  for (const ch of shuffle(Array.from({ length: 18 }, (_, i) => i + 1)).slice(0, 2)) {
    for (const v of await versesByChapter(ch)) {
      for (const t of lineFor(v, mode).split(/\s+/)) {
        const w = clean(t);
        if (usable(w) && w !== target.w && Math.abs(len(w) - len(target.w)) <= 2) pool.add(w);
      }
    }
  }
  const distractors = shuffle([...pool]).slice(0, 3);
  if (distractors.length < 3) return null;
  return { verse, mode, before, after, answer: target.w, options: shuffle([target.w, ...distractors]) };
}

export async function newBlankRound(mode: WordMode): Promise<BlankRound> {
  for (let i = 0; i < 20; i++) {
    const r = await tryRound(mode);
    if (r) return r;
  }
  throw new Error("Could not build a round");
}
