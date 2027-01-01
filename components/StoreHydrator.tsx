"use client";

import { useEffect } from "react";
import { useGitaStore } from "@/store/useGitaStore";

/** Applies persisted data after mount (keeps SSR output identical) and counts today's visit toward the streak. */
export default function StoreHydrator() {
  useEffect(() => {
    void Promise.resolve(useGitaStore.persist.rehydrate()).then(() => useGitaStore.getState().touchStreak());
  }, []);
  return null;
}
