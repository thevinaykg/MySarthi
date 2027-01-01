"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";
const Ctx = createContext<{ theme: Theme; toggle: () => void }>({ theme: "dark", toggle: () => {} });
export const useTheme = () => useContext(Ctx);

/** Inline script (runs before paint) to avoid a flash of the wrong theme. */
export const themeInitScript = `try{var t=localStorage.getItem('mysarthi-theme');if(t==='light'){document.documentElement.classList.add('light');var m=document.querySelector('meta[name=theme-color]');m&&m.setAttribute('content','#f6ebd4')}}catch(e){}`;

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    // Sync with what the init script applied before hydration.
    const light = document.documentElement.classList.contains("light");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(light ? "light" : "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f6ebd4" : "#0f172a");
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("light", next === "light");
      try { localStorage.setItem("mysarthi-theme", next); } catch {}
      const meta = document.querySelector('meta[name="theme-color"]');
      meta?.setAttribute("content", next === "light" ? "#f6ebd4" : "#0f172a");
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}
