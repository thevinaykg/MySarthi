"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import ShareAppButton from "@/components/ShareAppButton";
import { HeroAura } from "@/components/AmbientPeacockBackground";
import SeekButton from "@/components/SeekButton";
import StreakBar from "@/components/StreakBar";
import { pulseAmbient } from "@/lib/ambient";
import KrishnaCenterpiece from "@/components/KrishnaCenterpiece";
import PageHeader from "@/components/PageHeader";
import VerseReader from "@/components/VerseReader";
import ContinueCard from "@/components/home/ContinueCard";
import FeelingsPicker from "@/components/home/FeelingsPicker";
import SankalpCard from "@/components/home/SankalpCard";
import { type Feeling } from "@/data/feelings";
import { getVerse, randomVerse, verseOfTheDay } from "@/lib/verses";
import type { Verse } from "@/types/verse";

export default function Home() {
  const [verse, setVerse] = useState<Verse | null>(null);
  const [isDaily, setIsDaily] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [pos, setPos] = useState(0);

  const showFeelingVerse = useCallback(async (f: Feeling, i: number) => {
    const [c, v] = f.verses[i].split(".").map(Number);
    const next = await getVerse(c, v);
    if (next) setVerse(next);
    setPos(i);
    setIsDaily(false);
    pulseAmbient();
  }, []);

  const chooseFeeling = useCallback(
    async (f: Feeling | null) => {
      setFeeling(f);
      if (f) return showFeelingVerse(f, 0);
      setVerse(await verseOfTheDay());
      setIsDaily(true);
    },
    [showFeelingVerse],
  );

  // Computed on the client so it follows the user's local date.
  useEffect(() => {
    verseOfTheDay().then(setVerse);
  }, []);

  const seek = useCallback(async () => {
    setBusy(true);
    if (feeling) {
      await showFeelingVerse(feeling, (pos + 1) % feeling.verses.length);
      setBusy(false);
      return;
    }
    const next = await randomVerse(verse?.id);
    setVerse(next);
    setIsDaily(false);
    setBusy(false);
    pulseAmbient();
  }, [verse?.id, feeling, pos, showFeelingVerse]);

  return (
    <>
      <PageHeader title="Daily Darshan" hi="आज का दर्शन" subtitle="Today's verse, with Krishna's guidance." />
      <ContinueCard />
      <div className="relative">
        <HeroAura />
        <KrishnaCenterpiece speaking={speaking} />
      </div>

      <FeelingsPicker value={feeling} onChange={chooseFeeling} />

      <div className="mt-6 flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl">{isDaily ? "Verse of the day" : feeling ? `For when you feel ${feeling.label.toLowerCase()}` : "Guidance for you"}</p>
          <StreakBar className="mt-1.5 md:hidden" />
        </div>
        <SeekButton onClick={seek} disabled={busy} />
      </div>

      <div className="mt-3" aria-live="polite">
        {verse ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={verse.id}
              initial={{ opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -48 }}
              transition={{ type: "spring", stiffness: 180, damping: 24 }}
            >
              <VerseReader verse={verse} onSpeakingChange={setSpeaking} />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="glass skeleton h-96" aria-hidden />
        )}
      </div>
      <SankalpCard />
      <p className="mt-6 text-center text-sm leading-loose text-fg-muted">
        <Link href="/krishna" className="text-accent underline underline-offset-4">
          Let Krishna teach you a verse
        </Link>
        {" · "}
        <Link href="/meditate" className="text-accent underline underline-offset-4">
          One-minute breathing
        </Link>
        {" · "}
        <ShareAppButton />
      </p>
    </>
  );
}
