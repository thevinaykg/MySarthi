"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { LIFE_THEMES, type LifeTheme } from "@/lib/themes";

/** "All" plus life-theme pills with a sliding highlight. `themes` limits which ones are offered. */
export default function ThemePills({
  value,
  onChange,
  themes = LIFE_THEMES,
  label,
  className = "",
}: {
  value: string | null;
  onChange: (id: string | null) => void;
  themes?: LifeTheme[];
  label: string;
  className?: string;
}) {
  const group = useId();
  const items = [{ id: null as string | null, label: "All" }, ...themes.map((t) => ({ id: t.id as string | null, label: t.label }))];
  return (
    <div role="group" aria-label={label} className={`flex gap-1.5 overflow-x-auto pb-1 ${className}`}>
      {items.map((t) => {
        const on = value === t.id;
        return (
          <motion.button
            key={t.id ?? "all"}
            type="button"
            aria-pressed={on}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(on && t.id ? null : t.id)}
            className={`relative h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${on ? "text-midnight" : "bg-fg/[0.06] text-fg-muted"}`}
          >
            {on && <motion.span layoutId={`theme-pill-${group}`} className="absolute inset-0 rounded-full bg-marigold" transition={{ type: "spring", stiffness: 180, damping: 24 }} />}
            <span className="relative">{t.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
