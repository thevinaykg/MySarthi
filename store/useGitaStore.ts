"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

export type Lang = "sanskrit" | "hindi" | "english" | "both";
export type ReaderPrefs = { translit: boolean; hindi: boolean; english: boolean };

const STORE_KEY = "mysarthi:store:v2";
/** Keys written by the first version of the app (lib/storage.ts before Zustand). Read once and folded in. */
const LEGACY = { bookmarks: "mysarthi:bookmarks:v1", read: "mysarthi:read:v1", prefs: "mysarthi:reader-prefs:v1" };

const DEFAULT_PREFS: ReaderPrefs = { translit: true, hindi: true, english: true };

type Data = {
  bookmarks: string[];
  readIds: string[];
  xp: number;
  streak: { count: number; last: string | null };
  lang: Lang;
  readerPrefs: ReaderPrefs;
  /** The verse the reader last opened or marked read, for the Home "Continue" card. */
  lastVerse: string | null;
  /** Days (YYYY-MM-DD) on which the daily sankalp was done. */
  sankalpDays: string[];
  /** Journey id -> completed day numbers (1-based). */
  journeyDone: Record<string, number[]>;
  /** Day on which today's challenge was answered. */
  challengeDay: string | null;
};

type Actions = {
  toggleBookmark: (id: string) => void;
  toggleRead: (id: string) => void;
  addXp: (amount: number) => void;
  /** Call on each visit: extends the streak if today follows the last active day, restarts it after a gap. */
  touchStreak: () => void;
  setLang: (lang: Lang) => void;
  toggleReaderPref: (key: keyof ReaderPrefs) => void;
  setLastVerse: (id: string) => void;
  completeSankalp: (day: string) => void;
  completeJourneyDay: (id: string, day: number) => void;
  completeChallenge: (day: string) => void;
};

export type GitaState = Data & Actions & { hydrated: boolean };

export const XP_PER_READ = 5;
export const XP_SANKALP = 5;
export const XP_JOURNEY_DAY = 10;

/** Local date as YYYY-MM-DD, the key used for every daily thing. */
export const todayKey = () => dayKey();

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const strings = (raw: string | null): string[] => {
  try {
    const p: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(p) ? p.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};

/** First launch on the new store: carry over bookmarks, read progress and reader prefs so nobody loses them. */
const storage: StateStorage = {
  getItem(name) {
    const existing = window.localStorage.getItem(name);
    if (existing) return existing;
    const bookmarks = strings(window.localStorage.getItem(LEGACY.bookmarks));
    const readIds = strings(window.localStorage.getItem(LEGACY.read));
    let readerPrefs = DEFAULT_PREFS;
    try {
      const p = JSON.parse(window.localStorage.getItem(LEGACY.prefs) ?? "null");
      if (p && typeof p === "object") readerPrefs = { ...DEFAULT_PREFS, ...p };
    } catch {
      // ignore corrupt legacy prefs
    }
    if (!bookmarks.length && !readIds.length) return null;
    return JSON.stringify({ state: { bookmarks, readIds, readerPrefs }, version: 2 });
  },
  setItem: (name, value) => window.localStorage.setItem(name, value),
  removeItem: (name) => window.localStorage.removeItem(name),
};

export const useGitaStore = create<GitaState>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      readIds: [],
      xp: 0,
      streak: { count: 0, last: null },
      lang: "sanskrit",
      readerPrefs: DEFAULT_PREFS,
      lastVerse: null,
      sankalpDays: [],
      journeyDone: {},
      challengeDay: null,
      hydrated: false,

      toggleBookmark: (id) => set((s) => ({ bookmarks: s.bookmarks.includes(id) ? s.bookmarks.filter((x) => x !== id) : [id, ...s.bookmarks] })),
      toggleRead: (id) =>
        set((s) => {
          const read = s.readIds.includes(id);
          return {
            readIds: read ? s.readIds.filter((x) => x !== id) : [id, ...s.readIds],
            lastVerse: read ? s.lastVerse : id,
            // Un-reading takes the XP back, so toggling can't be farmed.
            xp: Math.max(0, s.xp + (read ? -XP_PER_READ : XP_PER_READ)),
          };
        }),
      addXp: (amount) => set((s) => ({ xp: Math.max(0, s.xp + amount) })),
      touchStreak: () => {
        const today = dayKey();
        const { streak } = get();
        if (streak.last === today) return;
        const y = new Date();
        y.setDate(y.getDate() - 1);
        set({ streak: { count: streak.last === dayKey(y) ? streak.count + 1 : 1, last: today } });
      },
      setLang: (lang) => set({ lang }),
      setLastVerse: (id) => set((s) => (s.lastVerse === id ? s : { lastVerse: id })),
      completeSankalp: (day) =>
        set((s) => (s.sankalpDays.includes(day) ? s : { sankalpDays: [day, ...s.sankalpDays].slice(0, 400), xp: s.xp + XP_SANKALP })),
      completeJourneyDay: (id, day) =>
        set((s) => {
          const done = s.journeyDone[id] ?? [];
          if (done.includes(day)) return s;
          return { journeyDone: { ...s.journeyDone, [id]: [...done, day] }, xp: s.xp + XP_JOURNEY_DAY };
        }),
      completeChallenge: (day) => set({ challengeDay: day }),
      toggleReaderPref: (key) => set((s) => ({ readerPrefs: { ...s.readerPrefs, [key]: !s.readerPrefs[key] } })),
    }),
    {
      name: STORE_KEY,
      version: 2,
      storage: createJSONStorage(() => storage),
      // Server and first client render must match, so the saved data is applied after mount (see StoreHydrator).
      skipHydration: true,
      partialize: ({ bookmarks, readIds, xp, streak, lang, readerPrefs, lastVerse, sankalpDays, journeyDone, challengeDay }) => ({ bookmarks, readIds, xp, streak, lang, readerPrefs, lastVerse, sankalpDays, journeyDone, challengeDay }),
      onRehydrateStorage: () => () => useGitaStore.setState({ hydrated: true }),
    },
  ),
);
