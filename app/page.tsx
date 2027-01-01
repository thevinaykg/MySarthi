"use client";

import { TapButton } from "@/components/Tap";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import KrishnaCenterpiece from "@/components/KrishnaCenterpiece";
import PageHeader from "@/components/PageHeader";
import VerseReader from "@/components/VerseReader";
import { randomVerse, verseOfTheDay } from "@/lib/verses";
import type { Verse } from "@/types/verse";

export default function Home() {
  const [verse, setVerse] = useState<Verse | null>(null);
  const [isDaily, setIsDaily] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [busy, setBusy] = useState(false);

  // Computed on the client so it follows the user's local date.
  useEffect(() => {
    verseOfTheDay().then(setVerse);
  }, []);

  const seek = useCallback(async () => {
    setBusy(true);
    const next = await randomVerse(verse?.id);
    setVerse(next);
    setIsDaily(false);
    setBusy(false);
  }, [verse?.id]);

  return (
    <>
      <PageHeader title="Daily Darshan" hi="आज का दर्शन" subtitle="Today's verse, with Krishna's guidance." />
      <KrishnaCenterpiece speaking={speaking} />

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-widest text-fg-muted uppercase">{isDaily ? "Verse of the day" : "Guidance for you"}</p>
        <TapButton
          onClick={seek}
          disabled={busy}
          className="flex h-11 items-center gap-2 rounded-full bg-teal-700 px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          <Sparkles className="size-4" /> Seek Guidance
        </TapButton>
      </div>

      <div className="mt-3" aria-live="polite">
        {verse ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={verse.id}
              initial={{ opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -48 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <VerseReader verse={verse} onSpeakingChange={setSpeaking} />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="glass h-96 animate-pulse" aria-hidden />
        )}
      </div>
    </>
  );
}
