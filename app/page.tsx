"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import VerseCard from "@/components/VerseCard";
import { verseOfTheDay } from "@/lib/verses";
import type { Verse } from "@/types/verse";

export default function Home() {
  // Computed on the client so it follows the user's local date.
  const [verse, setVerse] = useState<Verse | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVerse(verseOfTheDay());
  }, []);

  return (
    <>
      <PageHeader title="Daily Darshan" hi="आज का दर्शन" subtitle="Today's verse, with Krishna's guidance." />
      {verse ? <VerseCard verse={verse} /> : <div className="glass h-96 animate-pulse" aria-hidden />}
    </>
  );
}
