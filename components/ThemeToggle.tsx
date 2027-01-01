"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isLight = theme === "light";
  return (
    <button
      onClick={toggle}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      className={`glass grid size-11 place-items-center rounded-full! transition active:scale-95 ${className}`}
    >
      {isLight ? <Moon className="size-5" /> : <Sun className="size-5 text-marigold-light" />}
    </button>
  );
}
