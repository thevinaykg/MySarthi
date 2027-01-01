"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny persistence layer for bookmarks. Everything goes through `BookmarkStore`, so moving to Supabase later
 * means writing another implementation of this interface (e.g. optimistic local cache + remote sync) and
 * swapping `bookmarkStore` below. Components only use `useBookmarks()`.
 */
export interface BookmarkStore {
  /** Verse ids ("2.47"), most recently saved first. */
  getAll(): readonly string[];
  toggle(id: string): void;
  subscribe(listener: () => void): () => void;
}

const KEY = "mysarthi:bookmarks:v1";
const EMPTY: readonly string[] = [];

function createLocalStorageStore(): BookmarkStore {
  let cache: readonly string[] | null = null;
  const listeners = new Set<() => void>();

  const read = (): readonly string[] => {
    try {
      const raw = window.localStorage.getItem(KEY);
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
        window.localStorage.setItem(KEY, JSON.stringify(cache));
      } catch {
        // Storage full or blocked (private mode): keep the in-memory state for this session.
      }
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      // Other tabs changing the list.
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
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

let store: BookmarkStore | undefined;
const getStore = () => (store ??= createLocalStorageStore());

export function useBookmarks() {
  const ids = useSyncExternalStore(
    (l) => getStore().subscribe(l),
    () => getStore().getAll(),
    () => EMPTY,
  );
  const toggle = useCallback((id: string) => getStore().toggle(id), []);
  const isBookmarked = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, toggle, isBookmarked };
}
