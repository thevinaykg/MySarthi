"use client";

import { useCallback, useMemo } from "react";
import { useGitaStore, type ReaderPrefs } from "@/store/useGitaStore";

/**
 * Thin hooks over the Zustand store (store/useGitaStore.ts, persisted to localStorage).
 * Components keep using these; swapping localStorage for a remote backend later means changing the store's storage only.
 */
export type { ReaderPrefs };

export function useHydrated() {
  return useGitaStore((s) => s.hydrated);
}

export function useBookmarks() {
  const ids = useGitaStore((s) => s.bookmarks);
  const toggle = useGitaStore((s) => s.toggleBookmark);
  const isBookmarked = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, toggle, isBookmarked };
}

/** Verses the reader has marked as read. Ids are "<chapter>.<verse>". */
export function useReadProgress() {
  const ids = useGitaStore((s) => s.readIds);
  const toggle = useGitaStore((s) => s.toggleRead);
  const set = useMemo(() => new Set(ids), [ids]);
  const isRead = useCallback((id: string) => set.has(id), [set]);
  const readCount = useCallback((chapter: number) => ids.reduce((n, id) => (id.startsWith(`${chapter}.`) ? n + 1 : n), 0), [ids]);
  return { ids, toggle, isRead, readCount, total: ids.length };
}

export function useReaderPrefs() {
  const prefs = useGitaStore((s) => s.readerPrefs);
  const toggle = useGitaStore((s) => s.toggleReaderPref);
  return { prefs, toggle };
}

export function useProgress() {
  const xp = useGitaStore((s) => s.xp);
  const streak = useGitaStore((s) => s.streak.count);
  const addXp = useGitaStore((s) => s.addXp);
  return { xp, streak, addXp };
}
