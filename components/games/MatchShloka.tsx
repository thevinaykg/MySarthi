"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import PeacockCard from "@/components/PeacockCard";
import OptionTile, { type TileState } from "@/components/games/OptionTile";
import { DILEMMAS, type Dilemma } from "@/data/dilemmas";
import { getVerse } from "@/lib/verses";
import { useProgress } from "@/lib/storage";
import type { Verse } from "@/types/verse";

const ROUNDS = 5;
const XP = 10;

function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const newGame = () =>
  shuffle(DILEMMAS)
    .slice(0, ROUNDS)
    .map((d) => ({ d, options: shuffle([d, ...shuffle(DILEMMAS.filter((x) => x.id !== d.id)).slice(0, 3)]) }));

export default function MatchShloka({ onExit }: { onExit: () => void }) {
  const [game, setGame] = useState(newGame);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [verse, setVerse] = useState<Verse | null>(null);
  const { addXp } = useProgress();

  const current = game[round];
  const done = round >= game.length;

  useEffect(() => {
    if (!current) return;
    const [c, v] = current.d.verse.split(".").map(Number);
    let live = true;
    getVerse(c, v).then((x) => live && setVerse(x ?? null));
    return () => {
      live = false;
    };
  }, [current]);

  const answer = (o: Dilemma) => {
    if (picked) return;
    setPicked(o.id);
    if (o.id === current.d.id) {
      setScore((s) => s + 1);
      addXp(XP);
    }
  };

  const next = () => {
    setPicked(null);
    setVerse(null);
    setRound((r) => r + 1);
  };

  const restart = () => {
    setGame(newGame());
    setRound(0);
    setScore(0);
    setPicked(null);
    setVerse(null);
  };

  const stateOf = (o: Dilemma): TileState => (!picked ? "idle" : o.id === current.d.id ? "correct" : o.id === picked ? "wrong" : "dim");

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-fg-muted">
        <button onClick={onExit} className="h-10 rounded-full px-3 text-fg-muted hover:text-fg">← All games</button>
        <span aria-live="polite">{done ? "Finished" : `Round ${round + 1} of ${game.length}`} · {score} correct</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="end" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <PeacockCard className="glass-strong space-y-4 p-8 text-center">
              <p className="font-display text-3xl">{score} of {game.length}</p>
              <p className="text-fg-muted">
                {score === game.length ? "Every teaching matched. Krishna would smile." : score >= 3 ? "A steady mind. Try once more for a full set." : "Every round is a lesson. Read the explanations and try again."}
              </p>
              <p lang="hi" className="font-deva text-fg-muted">आपने {score * XP} XP अर्जित किए।</p>
              <div className="flex justify-center gap-3 pt-2">
                <button onClick={restart} className="h-11 rounded-full bg-teal-peacock px-6 text-sm font-medium text-ivory">Play again</button>
                <button onClick={onExit} className="h-11 rounded-full bg-fg/[0.07] px-6 text-sm font-medium">All games</button>
              </div>
            </PeacockCard>
          </motion.div>
        ) : (
          <motion.div key={round} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: "spring", stiffness: 180, damping: 24 }} className="space-y-4">
            <PeacockCard className="glass-strong space-y-2 p-5">
              <p className="text-sm text-fg-muted">Which teaching fits this moment?</p>
              <p className="font-display text-2xl leading-snug">{current.d.dilemma.en}</p>
              <p lang="hi" className="font-deva leading-relaxed text-fg-muted">{current.d.dilemma.hi}</p>
            </PeacockCard>

            <ul className="space-y-2">
              {current.options.map((o) => (
                <li key={o.id}>
                  <OptionTile state={stateOf(o)} disabled={!!picked} onClick={() => answer(o)}>
                    <span className="block leading-snug">{o.teaching.en}</span>
                    <span lang="hi" className="font-deva block text-sm leading-relaxed text-fg-muted">{o.teaching.hi}</span>
                  </OptionTile>
                </li>
              ))}
            </ul>

            <div aria-live="polite">
              {picked && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <PeacockCard className="space-y-3 p-5">
                    <p className="font-medium text-label">
                      {picked === current.d.id ? `Yes, +${XP} XP.` : "Not quite."} Bhagavad Gita {current.d.verse}
                    </p>
                    {verse && <p className="font-deva text-lg leading-relaxed whitespace-pre-line">{verse.sanskrit}</p>}
                    <p className="leading-relaxed">{current.d.why.en}</p>
                    <p lang="hi" className="font-deva leading-relaxed text-fg-muted">{current.d.why.hi}</p>
                    <button onClick={next} className="mt-1 h-11 rounded-full bg-marigold px-6 text-sm font-medium text-midnight">
                      {round + 1 === game.length ? "See result" : "Next round"}
                    </button>
                  </PeacockCard>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
