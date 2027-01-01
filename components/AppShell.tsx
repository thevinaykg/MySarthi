"use client";

import { usePathname } from "next/navigation";
import Navigation from "./Navigation";
import ThemeSwitcher from "./ThemeSwitcher";
import StreakBar from "./StreakBar";
import AudioControls from "./AudioControls";
import PageTransition from "./PageTransition";
import ServiceWorker from "./ServiceWorker";
import StoreHydrator from "./StoreHydrator";
import AmbientPeacockBackground from "./AmbientPeacockBackground";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-marigold focus:px-4 focus:py-2 focus:text-midnight">Skip to content</a>
      <AmbientPeacockBackground scene={pathname === "/" ? "full" : "calm"} />
      <StoreHydrator />
      <ServiceWorker />
      <Navigation />
      {/* Top-right cluster: streak on desktop, music and voice everywhere */}
      <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[8rem] z-40 flex items-center gap-2 md:top-4 md:right-4">
        <StreakBar className="hidden md:block" />
        <AudioControls />
      </div>
      {/* Mobile top bar */}
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl font-semibold text-gradient-gold">MySarthi</span>
          <span className="font-deva text-sm text-fg-muted">गीता</span>
        </div>
        <ThemeSwitcher />
      </header>
      <main id="main" tabIndex={-1} className="outline-none mx-auto w-full max-w-3xl px-5 pt-6 pb-32 md:pt-10 md:pl-32 md:pb-12"><PageTransition>{children}</PageTransition></main>
    </>
  );
}
