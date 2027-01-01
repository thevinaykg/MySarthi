export const RANKS = [
  { id: "seeker", name: "Seeker", hi: "साधक", min: 0 },
  { id: "apprentice", name: "Arjuna's Apprentice", hi: "अर्जुन का शिष्य", min: 100 },
  { id: "karma-yogi", name: "Karma Yogi", hi: "कर्मयोगी", min: 400 },
] as const;

export function rankFor(xp: number) {
  const index = RANKS.reduce((best, r, i) => (xp >= r.min ? i : best), 0);
  const rank = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  return { rank, next, progress: next ? (xp - rank.min) / (next.min - rank.min) : 1 };
}
