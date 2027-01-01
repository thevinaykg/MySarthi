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
  /** Simple Hindi meaning */
  hindi: string;
  /** English translation */
  english: string;
  /** Set when `english` is not Swami Sivananda's translation */
  translationNote?: string;
  /** Optional longer English explanation */
  commentary?: string;
  /** Short practical life takeaway. Both strings are empty when the source has none for this verse. */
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
