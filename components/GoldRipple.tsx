"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/** A calm golden ring that opens from the centre of its (relatively positioned) parent. Bump `trigger` to play it. */
export default function GoldRipple({ trigger }: { trigger: number }) {
  const reduce = useReducedMotion();
  if (reduce || trigger === 0) return null;
  return (
    <AnimatePresence>
      <motion.span
        key={trigger}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] border border-marigold/70"
        initial={{ scale: 0.7, opacity: 0.7 }}
        animate={{ scale: 2, opacity: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </AnimatePresence>
  );
}
