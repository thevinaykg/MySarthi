"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import PeacockCard from "@/components/PeacockCard";
import OptionTile, { type TileState } from "@/components/games/OptionTile";
import { DILEMMAS, type Dilemma } from "@/data/dilemmas";
import { challengeIndex } from "@/data/sankalps";
import { useHydrated, useProgress } from "@/lib/storage";
import { todayKey, useGitaStore } from "@/store/useGitaStore";

const XP = 10;

/** Seeded shuffle, so today's question and its options are the same for everyone, all day. */
function options(d: Dilemma, seed: number): Dilemma[] {
  const others = DILEMMAS.filter((x) => x.id !== d.id);
  const picks = [0, 1, 2].map((i) => others[(seed * 7 + i * 5) % others.length]).filter((x, i, a) => a.indexOf(x) === i);
  for (const o of others) if (picks.length < 3 && !picks.includes(o)) picks.push(o);
  const all = [d, ...picks];
  const r = seed % all.length;
  return [...all.slice(r), ...all.slice(0, r)];
}

/** One question from Match the Shloka, playable on its own at the top of Play. Once a day. */
export default function DailyChallenge() {
  const hydrated = useHydrated();
  const today = todayKey();
  const answeredToday = useGitaStore((s) => s.challengeDay === today);
  const complete = useGitaStore((s) => s.completeChallenge);
  const { addXp } = useProgress();
  const [picked, setPicked] = useState<string | null>(null);

  const idx = challengeIndex(DILEMMAS.length);
  const d = DILEMMAS[idx];
  const opts = useMemo(() => options(d, idx), [d, idx]);
  const locked = !hydrated || (answeredToday && !picked);

  const stateOf = (o: Dilemma): TileState => (!picked ? "idle" : o.id === d.id ? "correct" : o.id === picked ? "wrong" : "dim");

  return (
    <PeacockCard className="glass-strong space-y-3 p-5">
      <p className="flex items-center gap-1.5 text-sm font-medium text-label">
        <Sparkles className="size-4" aria-hidden /> Today&apos;s challenge <span lang="hi" className="font-deva text-fg-muted">· आज की चुनौती</span>
      </p>
      {locked && answeredToday ? (
        <p className="leading-relaxed text-fg-muted">You have answered today&apos;s challenge. A new one arrives tomorrow.</p>
      ) : (
        <>
          <p className="font-display text-xl leading-snug">{d.dilemma.en}</p>
          <p lang="hi" className="font-deva text-sm leading-relaxed text-fg-muted">{d.dilemma.hi}</p>
          <ul className="space-y-2">
            {opts.map((o) => (
              <li key={o.id}>
                <OptionTile
                  state={stateOf(o)}
                  disabled={!hydrated || !!picked}
                  onClick={() => {
                    setPicked(o.id);
                    complete(today);
                    if (o.id === d.id) addXp(XP);
                  }}
                >
                  <span className="block leading-snug">{o.teaching.en}</span>
                  <span lang="hi" className="font-deva block text-sm leading-relaxed text-fg-muted">{o.teaching.hi}</span>
                </OptionTile>
              </li>
            ))}
          </ul>
          <div aria-live="polite">
            {picked && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-marigold/[0.08] p-4 text-sm leading-relaxed">
                <p className="font-medium text-label">{picked === d.id ? `Yes, +${XP} XP.` : "Not quite."} Bhagavad Gita {d.verse}</p>
                <p className="mt-1">{d.why.en}</p>
                <p lang="hi" className="font-deva mt-1 text-fg-muted">{d.why.hi}</p>
              </motion.div>
            )}
          </div>
        </>
      )}
    </PeacockCard>
  );
}
