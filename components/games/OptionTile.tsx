"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import GoldRipple from "@/components/GoldRipple";

export type TileState = "idle" | "correct" | "wrong" | "dim";

/** A tactile answer tile. Correct answers open a golden ripple; wrong ones soften to lotus rose. */
export default function OptionTile({ state, disabled, onClick, children, className = "" }: { state: TileState; disabled: boolean; onClick: () => void; children: ReactNode; className?: string }) {

  const tone =
    state === "correct"
      ? "bg-emerald/25 text-fg"
      : state === "wrong"
        ? "bg-lotus/15 text-fg-muted"
        : state === "dim"
          ? "bg-fg/[0.04] text-fg-muted opacity-60"
          : "bg-fg/[0.06] text-fg";

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 180, damping: 24 }}
      className={`relative min-h-14 w-full rounded-2xl px-4 py-3 text-left transition-colors ${tone} ${className}`}
    >
      <GoldRipple trigger={state === "correct" ? 1 : 0} />
      <span className="flex items-center justify-between gap-3">
        <span>{children}</span>
        {state === "correct" && <Check className="size-5 shrink-0 text-marigold" aria-label="Correct" />}
      </span>
    </motion.button>
  );
}
