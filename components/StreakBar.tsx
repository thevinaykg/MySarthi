"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Flame } from "lucide-react";
import { rankFor } from "@/lib/rank";
import { useProgress } from "@/lib/storage";
import { EASE, SPRING } from "@/lib/motion";

/** Streak + rank progress: a gold fill with a slow shimmer, and a small tooltip with the details on hover or focus. */
export default function StreakBar({ className = "" }: { className?: string }) {
  const { xp, streak } = useProgress();
  const { rank, next, progress } = rankFor(xp);
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative ${className}`} onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)}>
      <motion.button
        type="button"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.94 }}
        transition={SPRING}
        aria-label={`${streak} day streak, ${xp} XP, rank ${rank.name}`}
        className="glass flex h-10 items-center gap-2.5 rounded-full! pr-4 pl-3 text-sm"
      >
        <Flame className="size-4 text-marigold" aria-hidden />
        <span className="tabular-nums">{streak}</span>
        <span className="relative block h-1.5 w-16 overflow-hidden rounded-full bg-fg/10" aria-hidden>
          <motion.span className="absolute inset-y-0 left-0 overflow-hidden rounded-full bg-marigold" initial={false} animate={{ width: `${Math.max(4, progress * 100)}%` }} transition={SPRING}>
            <span className="shimmer-sweep absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/60 to-transparent" />
          </motion.span>
        </span>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="glass-strong absolute top-12 left-0 z-50 md:right-0 md:left-auto w-52 space-y-1 bg-bg/90 p-3 text-sm backdrop-blur-xl"
          >
            <p className="font-display text-lg leading-tight">{rank.name}</p>
            <p className="text-fg-muted">{streak}-day streak · {xp} XP</p>
            <p className="text-fg-muted">{next ? `${next.min - xp} XP to ${next.name}` : "Highest rank reached"}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
