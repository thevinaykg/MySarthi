"use client";

import { useEffect } from "react";
import { useHydrated } from "@/lib/storage";
import { useGitaStore } from "@/store/useGitaStore";

/** Remembers the verse being read so Home can offer to continue from it. */
export default function TrackVerse({ id }: { id: string }) {
  const hydrated = useHydrated();
  useEffect(() => {
    // Wait for the saved data to load first, or hydration would overwrite the write.
    if (hydrated) useGitaStore.getState().setLastVerse(id);
  }, [hydrated, id]);
  return null;
}
