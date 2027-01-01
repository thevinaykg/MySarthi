export type Bilingual = { en: string; hi: string };

/** A single Bhagavad Gita verse. Mirrors data/verse.schema.json. */
export interface Verse {
  /** Stable id, "<chapter>.<verse>" e.g. "2.47" */
  id: string;
  chapter: number;
  verse: number;
  /** Original Sanskrit in Devanagari */
  sanskrit: string;
  /** IAST transliteration */
  transliteration: string;
  /** Hindi meaning */
  hindi: string;
  /** English meaning */
  english: string;
  /** Short practical life takeaway */
  takeaway: Bilingual;
  /** Free-form tags used by games and filtering */
  themes: string[];
}

export interface Chapter {
  number: number;
  name: { sa: string; en: string; hi: string };
  /** Human title, e.g. "The Yoga of Action" */
  title: Bilingual;
  verseCount: number;
}
