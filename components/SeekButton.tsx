"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { SPRING } from "@/lib/motion";

/** Eight specks that fly outwards from the button centre; deterministic so renders match. */
const SPECKS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.2;
  const r = 34 + (i % 3) * 10;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, size: 3 + (i % 3) };
});

/** Teal primary button: light sweep on hover, sparkle half-turn, and a tiny golden burst on click. */
export default function SeekButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState(0);

  return (
    <motion.button
      type="button"
      initial="rest"
      whileHover={disabled ? undefined : "hover"}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      transition={SPRING}
      disabled={disabled}
      onClick={() => {
        setBurst((n) => n + 1);
        onClick();
      }}
      className="relative flex h-11 items-center gap-2 rounded-full bg-teal-peacock px-5 text-sm font-medium text-ivory disabled:opacity-60"
    >
      {/* light sweep (clipped to the pill) */}
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
        <motion.span
          className="absolute inset-y-0 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/30 to-transparent"
          variants={{ rest: { x: "-130%" }, hover: { x: reduce ? "-130%" : "380%" } }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </span>
      <motion.span variants={{ rest: { rotate: 0 }, hover: { rotate: reduce ? 0 : 180 } }} transition={SPRING} className="relative">
        <Sparkles className="size-4" />
      </motion.span>
      <span className="relative">Seek Guidance</span>

      <AnimatePresence>
        {!reduce &&
          burst > 0 &&
          SPECKS.map((p, i) => (
            <motion.span
              key={`${burst}-${i}`}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 rounded-full bg-marigold"
              style={{ width: p.size, height: p.size, marginLeft: -p.size / 2, marginTop: -p.size / 2 }}
              initial={{ x: 0, y: 0, opacity: 0.9, scale: 1 }}
              animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
      </AnimatePresence>
    </motion.button>
  );
}
