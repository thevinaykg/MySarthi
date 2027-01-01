"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import PeacockCard from "@/components/PeacockCard";
import OptionTile, { type TileState } from "@/components/games/OptionTile";
import { newBlankRound, type BlankRound, type WordMode } from "@/lib/gameWords";
import { useProgress } from "@/lib/storage";

const XP = 8;

export default function CompleteVerse({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<WordMode>("sanskrit");
  const [round, setRound] = useState<BlankRound | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, played: 0 });
  const { addXp } = useProgress();

  const load = useCallback(async (m: WordMode) => {
    setRound(null);
    setPicked(null);
    setFailed(false);
    try {
      setRound(await newBlankRound(m));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    let live = true;
    newBlankRound("sanskrit").then((r) => live && setRound(r), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const changeMode = (m: WordMode) => {
    if (m === mode) return;
    setMode(m);
    void load(m);
  };

  const answer = (w: string) => {
    if (!round || picked) return;
    setPicked(w);
    setScore((s) => ({ right: s.right + (w === round.answer ? 1 : 0), played: s.played + 1 }));
    if (w === round.answer) addXp(XP);
  };

  const stateOf = (w: string): TileState => (!picked || !round ? "idle" : w === round.answer ? "correct" : w === picked ? "wrong" : "dim");
  const deva = "font-deva leading-relaxed";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-fg-muted">
        <button onClick={onExit} className="h-10 rounded-full px-3 text-fg-muted hover:text-fg">← All games</button>
        <span aria-live="polite">{score.right} of {score.played} correct</span>
      </div>

      <div role="group" aria-label="Word language" className="relative mb-4 grid grid-cols-2 rounded-full bg-fg/[0.07] p-1">
        {(["sanskrit", "hindi"] as const).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => changeMode(m)} className={`relative h-9 rounded-full text-sm font-medium ${mode === m ? "text-midnight" : "text-fg-muted"}`}>
            {mode === m && <motion.span layoutId="cv-mode" className="absolute inset-0 rounded-full bg-marigold" transition={{ type: "spring", stiffness: 180, damping: 24 }} />}
            <span className="relative">{m === "sanskrit" ? "Sanskrit word" : "Hindi word"}</span>
          </button>
        ))}
      </div>

      {failed ? (
        <PeacockCard className="space-y-3 p-6 text-center">
          <p>Couldn&apos;t prepare a verse just now.</p>
          <button onClick={() => load(mode)} className="h-11 rounded-full bg-teal-peacock px-6 text-sm font-medium text-ivory">Try again</button>
        </PeacockCard>
      ) : !round ? (
        <div className="space-y-3" aria-hidden>
          <div className="skeleton h-32" />
          <div className="skeleton h-14" />
          <div className="skeleton h-14" />
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={round.verse.id + round.answer} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 180, damping: 24 }} className="space-y-4">
            <PeacockCard className="glass-strong space-y-3 p-5">
              <p className="text-sm text-fg-muted">Fill the missing word · Gita {round.verse.id}</p>
              <p className={`font-deva text-2xl ${deva}`} lang="hi">
                {round.before}{" "}
                <span className={`mx-0.5 inline-block min-w-16 rounded-lg px-2 text-center ${picked ? "bg-emerald/25 text-marigold" : "bg-fg/[0.08] text-fg-muted"}`}>
                  {picked ? round.answer : "_____"}
                </span>{" "}
                {round.after}
              </p>
              {round.mode === "hindi" && <p className={`text-sm text-fg-muted ${deva}`}>{round.verse.sanskrit.split("\n")[0]}</p>}
            </PeacockCard>

            <ul className="grid grid-cols-2 gap-2">
              {round.options.map((w) => (
                <li key={w}>
                  <OptionTile state={stateOf(w)} disabled={!!picked} onClick={() => answer(w)} className="text-center">
                    <span className={`font-deva text-xl ${deva}`} lang="hi">{w}</span>
                  </OptionTile>
                </li>
              ))}
            </ul>

            <div aria-live="polite">
              {picked && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <PeacockCard className="space-y-2 p-5">
                    <p className="font-medium text-label">{picked === round.answer ? `Yes, +${XP} XP.` : `Not quite. The word was ${round.answer}.`}</p>
                    <p lang="hi" className="font-deva leading-relaxed">{round.verse.hindi}</p>
                    {!/did not comment/i.test(round.verse.english) && <p className="leading-relaxed text-fg-muted">{round.verse.english}</p>}
                    <button onClick={() => load(mode)} className="mt-1 h-11 rounded-full bg-marigold px-6 text-sm font-medium text-midnight">Next verse</button>
                  </PeacockCard>
                </motion.div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
