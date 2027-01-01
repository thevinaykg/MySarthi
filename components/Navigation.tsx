"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { BookOpenText, Bookmark, Gamepad2, Sun, type LucideIcon } from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";
import { SPRING } from "@/lib/motion";

export const tabs: { href: string; label: string; hi: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", hi: "मुख्य", icon: Sun },
  { href: "/explore", label: "Explore", hi: "अध्याय", icon: BookOpenText },
  { href: "/play", label: "Play", hi: "खेल", icon: Gamepad2 },
  { href: "/saved", label: "Saved", hi: "सहेजे", icon: Bookmark },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** The icon eases up and turns slightly when its item is hovered (parent sets `whileHover="hover"`). */
const iconVariants = { rest: { scale: 1, rotate: 0 }, hover: { scale: 1.12, rotate: -6 } };

/** Floating pill on mobile, slim side rail on desktop. */
export default function Navigation() {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <>
      {/* Desktop side rail */}
      <aside className="rounded-glass fixed inset-y-4 left-4 z-40 hidden w-24 flex-col items-center justify-between border border-(--glass-border) bg-bg/85 py-6 backdrop-blur-xl transition-colors duration-500 md:flex">
        <Link href="/" aria-label="MySarthi home" className="rounded-2xl">
          <motion.span
            className="flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5"
            style={{ transformPerspective: 400 }}
            whileHover={reduce ? undefined : { scale: 1.06, boxShadow: "0 0 28px 2px rgba(233,168,76,0.28)" }}
            whileTap={reduce ? undefined : { rotateY: 180, scale: 0.94 }}
            transition={SPRING}
          >
            <span className="font-deva text-2xl text-gradient-gold">सा</span>
            <span className="text-[11px] font-medium text-fg-muted">Sarthi</span>
          </motion.span>
        </Link>

        <nav aria-label="Primary" className="flex flex-col gap-2">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <motion.div key={href} initial="rest" whileHover="hover" whileTap={{ scale: 0.94 }} animate="rest" transition={SPRING}>
                <motion.div variants={{ rest: { x: 0 }, hover: { x: reduce ? 0 : 3 } }} transition={SPRING}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className="relative flex w-16 flex-col items-center gap-1 rounded-2xl py-2.5 text-xs font-medium"
                  >
                    {active && (
                      <>
                        <motion.span layoutId="rail-pill" className="absolute inset-0 rounded-2xl bg-teal-peacock/35" transition={SPRING} />
                        <motion.span layoutId="rail-bar" className="absolute top-3 bottom-3 -left-2 w-1 rounded-full bg-marigold shadow-[0_0_10px_rgba(233,168,76,0.6)]" transition={SPRING} />
                      </>
                    )}
                    <motion.span variants={reduce ? undefined : iconVariants} transition={SPRING} className="relative">
                      <Icon className={`size-5 transition-colors duration-300 ${active ? "text-accent" : "text-fg-muted"}`} />
                    </motion.span>
                    <span className={`relative transition-colors duration-300 ${active ? "text-fg" : "text-fg-muted"}`}>{label}</span>
                  </Link>
                </motion.div>
              </motion.div>
            );
          })}
        </nav>

        <ThemeSwitcher vertical />
      </aside>

      {/* Mobile floating pill */}
      <nav aria-label="Primary" className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 md:hidden">
        <ul className="flex w-full max-w-sm items-center justify-between rounded-full border border-(--glass-border) bg-bg/85 p-1.5 backdrop-blur-xl transition-colors duration-500">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href} className="flex-1">
                <motion.div whileTap={{ scale: 0.94 }} transition={SPRING}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className="relative flex flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium"
                  >
                    {active && <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-teal-peacock/35" transition={SPRING} />}
                    <Icon className={`relative size-5 transition-colors duration-300 ${active ? "text-accent" : "text-fg-muted"}`} />
                    <span className={`relative transition-colors duration-300 ${active ? "text-fg" : "text-fg-muted"}`}>{label}</span>
                  </Link>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
