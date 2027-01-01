"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Award, Flame, Puzzle, Swords, Zap } from "lucide-react";
import PeacockCard from "@/components/PeacockCard";
import MatchShloka from "@/components/games/MatchShloka";
import DailyChallenge from "@/components/games/DailyChallenge";
import CompleteVerse from "@/components/games/CompleteVerse";
import { rankFor } from "@/lib/rank";
import { useProgress } from "@/lib/storage";

type Game = "match" | "complete" | null;

const GAMES = [
  { id: "match" as const, title: "Match the Shloka", hi: "श्लोक मिलाएँ", blurb: "A real-life dilemma, and the Gita teaching that answers it.", icon: Swords },
  { id: "complete" as const, title: "Complete the Verse", hi: "श्लोक पूरा करें", blurb: "Find the missing Sanskrit or Hindi word from four tiles.", icon: Puzzle },
];

export default function PlayHub() {
  const { xp, streak } = useProgress();
  const [game, setGame] = useState<Game>(null);
  const { rank, next, progress } = rankFor(xp);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {game ? (
        <motion.div key={game} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {game === "match" ? <MatchShloka onExit={() => setGame(null)} /> : <CompleteVerse onExit={() => setGame(null)} />}
        </motion.div>
      ) : (
        <motion.div key="hub" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="space-y-4">
          <PeacockCard className="glass-strong glass-glow space-y-4 p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-marigold/15 text-marigold"><Award className="size-6" aria-hidden /></span>
              <div>
                <p className="font-display text-2xl leading-tight">{rank.name}</p>
                <p lang="hi" className="font-deva text-sm text-fg-muted">{rank.hi}</p>
              </div>
            </div>
            <div>
              <div className="h-1.5 overflow-hidden rounded-full bg-fg/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Progress to next rank">
                <motion.div className="h-full rounded-full bg-marigold" initial={false} animate={{ width: `${progress * 100}%` }} transition={{ type: "spring", stiffness: 180, damping: 24 }} />
              </div>
              <p className="mt-2 text-sm text-fg-muted">{next ? `${next.min - xp} XP to ${next.name}` : "You have reached the highest rank."}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-fg/[0.05] p-3">
                <dt className="flex items-center gap-1.5 text-sm text-fg-muted"><Zap className="size-4 text-marigold" aria-hidden /> Experience</dt>
                <dd className="font-display text-2xl">{xp} XP</dd>
              </div>
              <div className="rounded-2xl bg-fg/[0.05] p-3">
                <dt className="flex items-center gap-1.5 text-sm text-fg-muted"><Flame className="size-4 text-marigold" aria-hidden /> Daily streak</dt>
                <dd className="font-display text-2xl">{streak} {streak === 1 ? "day" : "days"}</dd>
              </div>
            </dl>
          </PeacockCard>

          <DailyChallenge />

          <ul className="grid gap-3 sm:grid-cols-2">
            {GAMES.map(({ id, title, hi, blurb, icon: Icon }) => (
              <li key={id}>
                <PeacockCard reveal className="h-full">
                  <motion.button type="button" whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 180, damping: 24 }} onClick={() => setGame(id)} className="flex h-full w-full flex-col items-start gap-3 p-5 text-left">
                    <span className="grid size-11 place-items-center rounded-full bg-teal-peacock/30 text-accent"><Icon className="size-5" aria-hidden /></span>
                    <span>
                      <span className="font-display block text-2xl leading-tight">{title}</span>
                      <span lang="hi" className="font-deva block text-sm text-fg-muted">{hi}</span>
                    </span>
                    <span className="text-sm leading-relaxed text-fg-muted">{blurb}</span>
                  </motion.button>
                </PeacockCard>
              </li>
            ))}
          </ul>
          <p className="text-center text-sm text-fg-muted">Earn XP by reading verses (+5) and answering correctly (+8 to +10).</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
