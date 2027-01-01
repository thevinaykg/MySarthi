"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Tiny persistence layer. Everything goes through `IdStore`, so moving to Supabase later means writing another
 * implementation of this interface (e.g. optimistic local cache + remote sync) and swapping the stores below.
 * Components only use the hooks at the bottom.
 */
export interface IdStore {
  /** Verse ids ("2.47"), most recently added first. */
  getAll(): readonly string[];
  toggle(id: string): void;
  subscribe(listener: () => void): () => void;
}

/** @deprecated kept as an alias; bookmarks are one `IdStore`. */
export type BookmarkStore = IdStore;

const EMPTY: readonly string[] = [];

function createLocalStorageStore(key: string): IdStore {
  let cache: readonly string[] | null = null;
  const listeners = new Set<() => void>();

  const read = (): readonly string[] => {
    try {
      const raw = window.localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  };
  const emit = () => listeners.forEach((l) => l());

  return {
    getAll() {
      return (cache ??= read());
    },
    toggle(id) {
      const cur = this.getAll();
      cache = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
      try {
        window.localStorage.setItem(key, JSON.stringify(cache));
      } catch {
        // Storage full or blocked (private mode): keep the in-memory state for this session.
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      // Other tabs changing the list.
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) {
          cache = null;
          emit();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

const stores = new Map<string, IdStore>();
const getStore = (key: string) => {
  let s = stores.get(key);
  if (!s) stores.set(key, (s = createLocalStorageStore(key)));
  return s;
};

const BOOKMARKS_KEY = "mysarthi:bookmarks:v1";
const READ_KEY = "mysarthi:read:v1";

function useIdStore(key: string) {
  const ids = useSyncExternalStore(
    (l) => getStore(key).subscribe(l),
    () => getStore(key).getAll(),
    () => EMPTY,
  );
  const toggle = useCallback((id: string) => getStore(key).toggle(id), [key]);
  return { ids, toggle };
}

export function useBookmarks() {
  const { ids, toggle } = useIdStore(BOOKMARKS_KEY);
  const isBookmarked = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, toggle, isBookmarked };
}

/** Verses the reader has marked as read. Ids are "<chapter>.<verse>". */
export function useReadProgress() {
  const { ids, toggle } = useIdStore(READ_KEY);
  const set = useMemo(() => new Set(ids), [ids]);
  const isRead = useCallback((id: string) => set.has(id), [set]);
  /** Number of read verses in a chapter. */
  const readCount = useCallback((chapter: number) => ids.reduce((n, id) => (id.startsWith(`${chapter}.`) ? n + 1 : n), 0), [ids]);
  return { ids, toggle, isRead, readCount, total: ids.length };
}

/** Reader display preferences (persisted so chapter reading keeps your choice). */
export type ReaderPrefs = { translit: boolean; hindi: boolean; english: boolean };
const PREFS_KEY = "mysarthi:reader-prefs:v1";
const DEFAULT_PREFS: ReaderPrefs = { translit: true, hindi: true, english: true };
let prefsCache: ReaderPrefs | null = null;
const prefsListeners = new Set<() => void>();

function readPrefs(): ReaderPrefs {
  try {
    const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? "null");
    return p && typeof p === "object" ? { ...DEFAULT_PREFS, ...p } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function useReaderPrefs() {
  const prefs = useSyncExternalStore(
    (l) => {
      prefsListeners.add(l);
      return () => prefsListeners.delete(l);
    },
    () => (prefsCache ??= readPrefs()),
    () => DEFAULT_PREFS,
  );
  const toggle = useCallback((k: keyof ReaderPrefs) => {
    prefsCache = { ...(prefsCache ?? readPrefs()), [k]: !(prefsCache ?? readPrefs())[k] };
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefsCache));
    } catch {
      // ignore
    }
    prefsListeners.forEach((l) => l());
  }, []);
  return { prefs, toggle };
}
