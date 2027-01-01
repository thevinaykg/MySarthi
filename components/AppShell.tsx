import Navigation from "./Navigation";
import ThemeToggle from "./ThemeToggle";
import AudioControls from "./AudioControls";
import PageTransition from "./PageTransition";
import ServiceWorker from "./ServiceWorker";
import StoreHydrator from "./StoreHydrator";
import AmbientBackground from "./AmbientBackground";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-marigold focus:px-4 focus:py-2 focus:text-midnight">Skip to content</a>
      <AmbientBackground />
      <StoreHydrator />
      <ServiceWorker />
      <Navigation />
      <AudioControls />
      {/* Mobile top bar */}
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl font-semibold text-gradient-gold">MySarthi</span>
          <span className="font-deva text-sm text-fg-muted">गीता</span>
        </div>
        <ThemeToggle />
      </header>
      <main id="main" tabIndex={-1} className="outline-none mx-auto w-full max-w-3xl px-5 pt-6 pb-32 md:pt-10 md:pl-32 md:pb-12"><PageTransition>{children}</PageTransition></main>
    </>
  );
}
