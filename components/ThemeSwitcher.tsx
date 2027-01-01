"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme, type ThemeMode } from "./ThemeProvider";
import { SPRING } from "@/lib/motion";

const OPTIONS: { id: ThemeMode; label: string; icon: LucideIcon }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

/** Light | Dark | System with a sliding pill. `vertical` stacks it for the desktop rail. */
export default function ThemeSwitcher({ vertical = false, className = "" }: { vertical?: boolean; className?: string }) {
  const { mode, setMode } = useTheme();
  const id = useId();
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={`relative flex rounded-full bg-fg/[0.07] p-1 ${vertical ? "flex-col" : ""} ${className}`}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const i = OPTIONS.findIndex((o) => o.id === mode);
        const next = OPTIONS[(i + d + OPTIONS.length) % OPTIONS.length];
        setMode(next.id);
        document.getElementById(`${id}-${next.id}`)?.focus();
      }}
    >
      {OPTIONS.map(({ id: opt, label, icon: Icon }) => {
        const on = mode === opt;
        return (
          <motion.button
            key={opt}
            id={`${id}-${opt}`}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            title={label}
            tabIndex={on ? 0 : -1}
            onClick={() => setMode(opt)}
            whileHover={on ? undefined : { scale: 1.1 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING}
            className="relative grid size-8 place-items-center rounded-full"
          >
            {on && <motion.span layoutId={`theme-pill-${id}`} className="absolute inset-0 rounded-full bg-marigold" transition={SPRING} />}
            <Icon className={`relative size-4 transition-colors duration-500 ${on ? "text-midnight" : "text-fg-muted"}`} />
          </motion.button>
        );
      })}
    </div>
  );
}
