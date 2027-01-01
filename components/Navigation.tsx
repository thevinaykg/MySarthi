"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { BookOpenText, Bookmark, Gamepad2, Sparkles, Sun, type LucideIcon } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export const tabs: { href: string; label: string; hi: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", hi: "मुख्य", icon: Sun },
  { href: "/explore", label: "Explore", hi: "अध्याय", icon: BookOpenText },
  { href: "/krishna", label: "Krishna", hi: "कृष्ण", icon: Sparkles },
  { href: "/play", label: "Play", hi: "खेल", icon: Gamepad2 },
  { href: "/saved", label: "Saved", hi: "सहेजे", icon: Bookmark },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Floating pill on mobile, slim side rail on desktop. */
export default function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop side rail */}
      <aside className="fixed inset-y-4 left-4 z-40 hidden w-24 flex-col items-center justify-between py-6 glass-strong glass-glow md:flex">
        <Link href="/" className="flex flex-col items-center gap-1" aria-label="MySarthi home">
          <span className="font-deva text-2xl text-gradient-gold">सा</span>
          <span className="text-[10px] font-semibold tracking-widest text-fg-muted uppercase">Sarthi</span>
        </Link>

        <nav aria-label="Primary" className="flex flex-col gap-2">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="relative flex w-16 flex-col items-center gap-1 rounded-2xl py-2.5 text-xs font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="rail-pill"
                    className="absolute inset-0 rounded-2xl bg-teal-peacock/25 ring-1 ring-teal-peacock-light/50"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <Icon className={`relative size-5 ${active ? "text-accent" : "text-fg-muted"}`} />
                <span className={`relative ${active ? "text-fg" : "text-fg-muted"}`}>{label}</span>
              </Link>
            );
          })}
        </nav>

        <ThemeToggle />
      </aside>

      {/* Mobile floating pill */}
      <nav
        aria-label="Primary"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 md:hidden"
      >
        <ul className="glass-strong glass-glow flex w-full max-w-sm items-center justify-between rounded-full! p-1.5">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="relative flex flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium"
                >
                  {active && (
                    <motion.span
                      layoutId="pill"
                      className="absolute inset-0 rounded-full bg-teal-peacock/30 ring-1 ring-teal-peacock-light/50"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon className={`relative size-5 ${active ? "text-accent" : "text-fg-muted"}`} />
                  <span className={`relative ${active ? "text-fg" : "text-fg-muted"}`}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
