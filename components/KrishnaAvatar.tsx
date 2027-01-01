"use client";

import { motion, useReducedMotion } from "motion/react";

/** Stylised animated Krishna: floating, breathing aura, swaying peacock feather, blinking, and flute notes while teaching. */
export default function KrishnaAvatar({ speaking = false }: { speaking?: boolean }) {
  const reduce = useReducedMotion();
  const loop = (duration: number, delay = 0) =>
    reduce ? {} : { duration, delay, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div className="relative mx-auto w-56 select-none sm:w-64" aria-hidden>
      {/* Aura */}
      <motion.div
        className="absolute inset-0 -z-10 rounded-full bg-teal-peacock/40 blur-3xl"
        animate={reduce ? undefined : { scale: [0.9, 1.1, 0.9], opacity: [0.5, 0.9, 0.5] }}
        transition={loop(5)}
      />
      {/* Floating notes */}
      {speaking &&
        !reduce &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute top-[42%] right-2 text-xl text-marigold-light"
            initial={{ opacity: 0, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], x: 30 + i * 8, y: -70 - i * 20 }}
            transition={{ duration: 2.6, delay: i * 0.8, repeat: Infinity, ease: "easeOut" }}
          >
            {i % 2 ? "♪" : "♫"}
          </motion.span>
        ))}

      <motion.svg
        viewBox="0 0 240 300"
        className="w-full overflow-visible drop-shadow-[0_12px_24px_rgb(0_0_0/0.35)]"
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={loop(4)}
      >
        <defs>
          <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b8def" />
            <stop offset="1" stopColor="#3b5fd0" />
          </linearGradient>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fde68a" />
            <stop offset="1" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="feather" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2dd4bf" />
            <stop offset="1" stopColor="#0d9488" />
          </linearGradient>
        </defs>

        {/* Robe / dhoti */}
        <path d="M50 300 C50 230 75 190 120 190 C165 190 190 230 190 300 Z" fill="url(#gold)" />
        <path d="M120 200 L120 300" stroke="#b45309" strokeWidth="2" opacity="0.35" />
        {/* Torso */}
        <path d="M78 215 C80 185 100 172 120 172 C140 172 160 185 162 215 C150 232 90 232 78 215 Z" fill="url(#skin)" />
        {/* Garland */}
        <path d="M90 190 C100 225 140 225 150 190" fill="none" stroke="#f472b6" strokeWidth="5" strokeDasharray="2 7" strokeLinecap="round" />
        {/* Neck */}
        <rect x="108" y="156" width="24" height="24" rx="10" fill="#4a74de" />
        {/* Head */}
        <ellipse cx="120" cy="120" rx="44" ry="50" fill="url(#skin)" />
        {/* Hair */}
        <path d="M76 112 C76 70 164 70 164 112 C150 92 90 92 76 112 Z" fill="#1e1b4b" />
        {/* Crown */}
        <path d="M88 86 L96 58 L108 78 L120 50 L132 78 L144 58 L152 86 Z" fill="url(#gold)" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="120" cy="74" r="5" fill="#f472b6" />

        {/* Peacock feather */}
        <motion.g
          style={{ originX: "144px", originY: "62px" }}
          animate={reduce ? undefined : { rotate: [-4, 6, -4] }}
          transition={loop(3.2)}
        >
          <path d="M144 62 C150 40 160 22 168 6" stroke="#0d9488" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="168" cy="16" rx="13" ry="20" transform="rotate(20 168 16)" fill="url(#feather)" />
          <ellipse cx="168" cy="16" rx="7" ry="12" transform="rotate(20 168 16)" fill="#1d4ed8" />
          <ellipse cx="168" cy="16" rx="3" ry="6" transform="rotate(20 168 16)" fill="#fbbf24" />
        </motion.g>

        {/* Tilak */}
        <path d="M120 96 v12" stroke="#fdf8ec" strokeWidth="3" strokeLinecap="round" />
        {/* Eyes (blink) */}
        {[100, 140].map((cx) => (
          <motion.ellipse
            key={cx}
            cx={cx}
            cy="124"
            rx="6"
            ry="7"
            fill="#0b1026"
            style={{ originX: `${cx}px`, originY: "124px" }}
            animate={reduce ? undefined : { scaleY: [1, 1, 0.08, 1, 1] }}
            transition={reduce ? undefined : { duration: 4.5, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }}
          />
        ))}
        {/* Smile / speaking mouth */}
        <motion.path
          d="M106 144 Q120 156 134 144"
          stroke="#fdf8ec"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          animate={speaking && !reduce ? { d: ["M106 144 Q120 154 134 144", "M108 144 Q120 162 132 144", "M106 144 Q120 154 134 144"] } : undefined}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
        {/* Cheeks */}
        <circle cx="94" cy="140" r="6" fill="#f9a8d4" opacity="0.35" />
        <circle cx="146" cy="140" r="6" fill="#f9a8d4" opacity="0.35" />

        {/* Flute */}
        <g transform="rotate(-18 120 232)">
          <rect x="52" y="228" width="136" height="9" rx="4.5" fill="#92400e" />
          {[80, 100, 120, 140, 160].map((x) => (
            <circle key={x} cx={x} cy="232.5" r="1.8" fill="#fde68a" />
          ))}
        </g>
        {/* Hands */}
        <circle cx="92" cy="240" r="9" fill="#4a74de" />
        <circle cx="150" cy="224" r="9" fill="#4a74de" />
      </motion.svg>
    </div>
  );
}
