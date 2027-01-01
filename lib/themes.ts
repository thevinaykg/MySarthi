/**
 * Life themes used to filter verses. Verse `themes` hold free-form tags (see types/verse.ts): the hand-tagged
 * sample verses use finer tags (karma, dharma, trust...) and the rest were assigned by scripts/tag-themes/tag.py
 * using the ids below. `aliases` fold the finer tags into a filter chip.
 */
export type LifeTheme = { id: string; label: string; hi: string; aliases?: string[] };

export const LIFE_THEMES: LifeTheme[] = [
  { id: "peace", label: "Peace", hi: "शांति" },
  { id: "focus", label: "Focus", hi: "एकाग्रता" },
  { id: "duty", label: "Duty", hi: "कर्तव्य", aliases: ["karma", "dharma", "purpose"] },
  { id: "overcoming-doubt", label: "Overcoming Doubt", hi: "संशय से मुक्ति" },
  { id: "courage", label: "Courage", hi: "साहस" },
  { id: "detachment", label: "Detachment", hi: "अनासक्ति" },
  { id: "devotion", label: "Devotion", hi: "भक्ति", aliases: ["surrender", "trust"] },
  { id: "self-mastery", label: "Self-mastery", hi: "आत्म-संयम", aliases: ["mindset", "growth"] },
  { id: "resilience", label: "Resilience", hi: "धैर्य", aliases: ["patience", "impermanence"] },
  { id: "wisdom", label: "Wisdom", hi: "ज्ञान" },
];

export function matchesTheme(tags: readonly string[], theme: LifeTheme): boolean {
  return tags.some((t) => t === theme.id || theme.aliases?.includes(t));
}
