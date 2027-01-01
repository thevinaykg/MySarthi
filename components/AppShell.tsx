import Navigation from "./Navigation";
import ThemeToggle from "./ThemeToggle";
import AudioControls from "./AudioControls";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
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
      <main className="mx-auto w-full max-w-3xl px-5 pt-6 pb-32 md:pt-10 md:pl-32 md:pb-12">{children}</main>
    </>
  );
}
