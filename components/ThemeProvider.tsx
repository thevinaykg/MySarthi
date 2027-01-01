"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark" | "system";
type Resolved = "light" | "dark";

const KEY = "mysarthi-theme";
const META = { dark: "#0f172a", light: "#faf6ee" };

/** Inline script (runs before paint) so the right theme is on the page before React hydrates. */
export const themeInitScript = `try{var t=localStorage.getItem('${KEY}');var l=t==='light'||(t==='system'&&!matchMedia('(prefers-color-scheme: dark)').matches);if(l){document.documentElement.classList.add('light');var m=document.querySelector('meta[name=theme-color]');m&&m.setAttribute('content','${META.light}')}}catch(e){}`;

/* ---- tiny external store for the chosen mode ---- */
const listeners = new Set<() => void>();
let cache: ThemeMode | null = null;
const readMode = (): ThemeMode => {
  try {
    const t = window.localStorage.getItem(KEY);
    return t === "light" || t === "system" ? t : "dark";
  } catch {
    return "dark";
  }
};
const systemQuery = () => window.matchMedia("(prefers-color-scheme: dark)");
const resolve = (mode: ThemeMode): Resolved => (mode === "system" ? (systemQuery().matches ? "dark" : "light") : mode);

function subscribe(l: () => void) {
  listeners.add(l);
  const mq = systemQuery();
  mq.addEventListener("change", l);
  return () => {
    listeners.delete(l);
    mq.removeEventListener("change", l);
  };
}

const Ctx = createContext<{ mode: ThemeMode; resolved: Resolved; setMode: (m: ThemeMode) => void }>({ mode: "dark", resolved: "dark", setMode: () => {} });
export const useTheme = () => useContext(Ctx);

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useSyncExternalStore(subscribe, () => (cache ??= readMode()), () => "dark" as ThemeMode);
  // For "system" this also re-evaluates whenever the OS switches between light and dark.
  const resolved = useSyncExternalStore(subscribe, () => resolve(mode), () => "dark" as Resolved);

  useEffect(() => {
    document.documentElement.classList.toggle("light", resolved === "light");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META[resolved]);
  }, [resolved]);

  const setMode = useCallback((m: ThemeMode) => {
    cache = m;
    try {
      window.localStorage.setItem(KEY, m);
    } catch {
      // private mode: the choice lasts for this session only
    }
    listeners.forEach((l) => l());
  }, []);

  return <Ctx.Provider value={{ mode, resolved, setMode }}>{children}</Ctx.Provider>;
}
