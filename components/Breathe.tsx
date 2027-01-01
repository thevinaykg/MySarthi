"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Mandala from "@/components/Mandala";
import VerseReader from "@/components/VerseReader";
import { syncMusic } from "@/lib/music";
import { useProgress } from "@/lib/storage";
import { getVerse } from "@/lib/verses";
import type { Verse } from "@/types/verse";

const TOTAL = 60; // seconds
const PHASES = [
  { id: "in", en: "Breathe in", hi: "श्वास लें", secs: 4, scale: 1 },
  { id: "hold", en: "Hold", hi: "रोकें", secs: 2, scale: 1 },
  { id: "out", en: "Breathe out", hi: "श्वास छोड़ें", secs: 6, scale: 0.6 },
] as const;
const CYCLE = PHASES.reduce((n, p) => n + p.secs, 0);
const XP = 5;

function phaseAt(t: number) {
  let r = t % CYCLE;
  for (const p of PHASES) {
    if (r < p.secs) return p;
    r -= p.secs;
  }
  return PHASES[0];
}

/** A one-minute breathing circle (4 in, 2 hold, 6 out), then a verse. Uses the app's lofi if music is on. */
export default function Breathe() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const [t, setT] = useState(0);
  const [verse, setVerse] = useState<Verse | null>(null);
  const { addXp } = useProgress();
  const started = useRef(0);

  useEffect(() => {
    void getVerse(6, 26).then((v) => setVerse(v ?? null));
  }, []);

  useEffect(() => {
    if (state !== "running") return;
    const id = setInterval(() => {
      const el = (performance.now() - started.current) / 1000;
      if (el >= TOTAL) {
        clearInterval(id);
        setT(TOTAL);
        setState("done");
        addXp(XP);
      } else setT(el);
    }, 100);
    return () => clearInterval(id);
  }, [state, addXp]);

  const start = () => {
    void syncMusic();
    started.current = performance.now();
    setT(0);
    setState("running");
  };

  const phase = phaseAt(t);
  const running = state === "running";

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative grid size-72 place-items-center" aria-hidden={!running}>
        <div className="absolute inset-0 grid place-items-center opacity-40">
          <Mandala className="size-full text-accent" />
        </div>
        <motion.div
          className="size-44 rounded-full bg-gradient-to-br from-teal-peacock-light/50 to-marigold/40 shadow-[0_0_60px_-10px_rgba(233,168,76,0.5)]"
          animate={{ scale: running && !reduce ? phase.scale : 0.8 }}
          transition={{ duration: running ? phase.secs : 0.6, ease: "easeInOut" }}
        />
      </div>

      <div aria-live="polite" className="min-h-14 text-center">
        {running && (
          <>
            <p className="font-display text-3xl">{phase.en}</p>
            <p lang="hi" className="font-deva text-fg-muted">{phase.hi}</p>
          </>
        )}
        {state === "idle" && <p className="text-fg-muted">Sit comfortably. Follow the circle as it opens and closes.</p>}
        {state === "done" && (
          <>
            <p className="font-display text-3xl">Well done</p>
            <p className="text-fg-muted">+{XP} XP. Carry this steadiness with you.</p>
          </>
        )}
      </div>

      {running && <p className="text-sm tabular-nums text-fg-muted">{Math.max(0, Math.ceil(TOTAL - t))}s</p>}
      {state !== "running" && (
        <button type="button" onClick={start} className="h-12 rounded-full bg-marigold px-8 font-medium text-midnight">
          {state === "done" ? "Breathe again" : "Begin"}
        </button>
      )}
      {running && (
        <button type="button" onClick={() => setState("idle")} className="h-10 rounded-full bg-fg/10 px-5 text-sm">
          Stop
        </button>
      )}

      <div className="w-full">
        <AnimatePresence>
          {state === "done" && verse && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <VerseReader verse={verse} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
