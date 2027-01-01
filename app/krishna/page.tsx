"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, RefreshCw } from "lucide-react";
import KrishnaAvatar from "@/components/KrishnaAvatar";
import PageHeader from "@/components/PageHeader";
import { randomVerse } from "@/lib/verses";
import type { Verse } from "@/types/verse";

type Step = "sanskrit" | "meaning" | "takeaway";

/** Not every verse has a takeaway in the source, so Krishna only offers that step when there is one. */
const stepsFor = (v: Verse | null): Step[] =>
  v && (v.takeaway.en || v.takeaway.hi) ? ["sanskrit", "meaning", "takeaway"] : ["sanskrit", "meaning"];

export default function KrishnaPage() {
  const [verse, setVerse] = useState<Verse | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Random on the client only, to keep server output deterministic.
    randomVerse().then(setVerse);
  }, []);

  const another = useCallback(async () => {
    const next = await randomVerse(verse?.id);
    setVerse(next);
    setStep(0);
  }, [verse?.id]);

  const steps = stepsFor(verse);
  const last = step === steps.length - 1;
  const current = steps[step];

  return (
    <>
      <PageHeader title="Krishna" hi="कृष्ण" subtitle="Let Krishna teach you a verse." />
      <KrishnaAvatar speaking={!!verse} />

      <div className="glass glass-glow relative mt-6 min-h-64 p-6" aria-live="polite">
        {/* Speech bubble tail */}
        <span className="glass absolute -top-2 left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-none! border-r-0! border-b-0!" aria-hidden />
        {verse ? (
          <>
            <p className="mb-3 text-xs font-semibold tracking-widest text-marigold-light uppercase">
              Chapter {verse.chapter} · Verse {verse.verse}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${verse.id}-${current}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                {current === "sanskrit" && (
                  <>
                    <p className="text-sm text-fg-muted">Listen, dear friend:</p>
                    <p className="font-deva text-2xl leading-relaxed whitespace-pre-line">{verse.sanskrit}</p>
                    <p className="text-sm text-accent italic whitespace-pre-line">{verse.transliteration}</p>
                  </>
                )}
                {current === "meaning" && (
                  <>
                    <p className="text-sm text-fg-muted">It means:</p>
                    <p className="leading-relaxed">{verse.english}</p>
                    <p className="font-deva leading-relaxed text-fg-muted">{verse.hindi}</p>
                  </>
                )}
                {current === "takeaway" && (
                  <>
                    <p className="text-sm text-fg-muted">For your life today:</p>
                    {verse.takeaway.en && <p className="leading-relaxed">{verse.takeaway.en}</p>}
                    {verse.takeaway.hi && <p className="font-deva leading-relaxed text-fg-muted">{verse.takeaway.hi}</p>}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="flex gap-1.5" aria-hidden>
                {steps.map((s, i) => (
                  <span key={s} className={`h-1.5 rounded-full transition-all ${i === step ? "w-6 bg-marigold" : "w-1.5 bg-fg/25"}`} />
                ))}
              </div>
              {last ? (
                <button onClick={another} className="flex items-center gap-2 rounded-full bg-teal-peacock px-5 py-2.5 text-sm font-semibold text-white transition active:scale-95">
                  <RefreshCw className="size-4" /> Another verse
                </button>
              ) : (
                <button onClick={() => setStep((s) => s + 1)} className="flex items-center gap-1 rounded-full bg-marigold px-5 py-2.5 text-sm font-semibold text-midnight transition active:scale-95">
                  Next <ChevronRight className="size-4" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="h-48 animate-pulse" aria-hidden />
        )}
      </div>
    </>
  );
}
