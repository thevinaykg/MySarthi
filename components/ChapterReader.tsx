"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import BookmarkButton from "@/components/BookmarkButton";
import GoldRipple from "@/components/GoldRipple";
import PeacockCard from "@/components/PeacockCard";
import ProgressRing from "@/components/ProgressRing";
import ThemePills from "@/components/ThemePills";
import { LIFE_THEMES, matchesTheme } from "@/lib/themes";
import { useReadProgress, useReaderPrefs, type ReaderPrefs } from "@/lib/storage";
import type { Verse } from "@/types/verse";

const TOGGLES: { key: keyof ReaderPrefs; label: string }[] = [
  { key: "translit", label: "Transliteration" },
  { key: "hindi", label: "हिन्दी" },
  { key: "english", label: "English" },
];

function ReadButton({ done, onToggle }: { done: boolean; onToggle: () => void }) {
  const [ripple, setRipple] = useState(0);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      aria-pressed={done}
      onClick={() => {
        if (!done) setRipple((n) => n + 1);
        onToggle();
      }}
      className={`relative flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ${done ? "bg-teal-peacock text-ivory" : "bg-fg/[0.07]"}`}
    >
      <GoldRipple trigger={ripple} />
      <Check className="size-4" /> {done ? "Read" : "Mark read"}
    </motion.button>
  );
}

export default function ChapterReader({ chapter, verses }: { chapter: number; verses: Verse[] }) {
  const { prefs, toggle: togglePref } = useReaderPrefs();
  const { isRead, toggle: toggleRead, readCount } = useReadProgress();
  // Arriving from a theme-filtered Explore grid (?theme=peace): `undefined` means "follow the URL until the reader picks".
  const urlTheme = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("theme"),
    () => null,
  );
  const [picked, setThemeId] = useState<string | null | undefined>(undefined);
  const themeId = picked === undefined ? urlTheme : picked;

  const theme = LIFE_THEMES.find((t) => t.id === themeId) ?? null;
  // Only offer themes that actually occur in this chapter.
  const available = useMemo(() => LIFE_THEMES.filter((t) => verses.some((v) => matchesTheme(v.themes, t))), [verses]);
  const shown = useMemo(() => (theme ? verses.filter((v) => matchesTheme(v.themes, theme)) : verses), [verses, theme]);
  const read = readCount(chapter);

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <ProgressRing value={read / verses.length} size={44} stroke={3}>
          <span className="text-[11px] font-medium">{Math.round((read / verses.length) * 100)}%</span>
        </ProgressRing>
        <p className="text-sm text-fg-muted">
          <span className="text-fg">{read}</span> of {verses.length} verses read
        </p>
      </div>

      <div className="sticky top-0 z-20 -mx-5 mb-4 space-y-1 bg-bg/80 px-5 py-2 backdrop-blur-md">
        <div role="group" aria-label="Show in verses" className="flex gap-1.5 overflow-x-auto">
          {TOGGLES.map((t) => (
            <motion.button
              key={t.key}
              type="button"
              whileTap={{ scale: 0.97 }}
              aria-pressed={prefs[t.key]}
              onClick={() => togglePref(t.key)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium ${prefs[t.key] ? "bg-teal-peacock text-ivory" : "bg-fg/[0.06] text-fg-muted"}`}
            >
              {t.label}
            </motion.button>
          ))}
        </div>
        <ThemePills value={themeId} onChange={setThemeId} themes={available} label="Filter by life theme" />
      </div>

      {shown.length === 0 ? (
        <p className="glass p-6 text-center text-fg-muted">No verses with this theme in this chapter.</p>
      ) : (
        <ol className="space-y-3">
          {shown.map((v) => {
            const done = isRead(v.id);
            return (
              <li key={v.id} id={`v${v.verse}`}>
                <PeacockCard reveal className={`space-y-3 p-4 ${done ? "opacity-80" : ""}`}>
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/explore/${chapter}/${v.verse}`} className="text-sm font-medium text-label">
                      {chapter}.{v.verse}
                    </Link>
                    <div className="flex items-center gap-1.5">
                      <BookmarkButton id={v.id} />
                      <ReadButton done={done} onToggle={() => toggleRead(v.id)} />
                    </div>
                  </div>
                  <p className="font-deva text-xl leading-relaxed whitespace-pre-line">{v.sanskrit}</p>
                  {prefs.translit && <p className="text-sm leading-relaxed text-accent italic whitespace-pre-line">{v.transliteration}</p>}
                  {(prefs.hindi || prefs.english) && (
                    <div className="space-y-2 pt-1">
                      {prefs.hindi && <p lang="hi" className="font-deva leading-relaxed">{v.hindi}</p>}
                      {prefs.english && <p lang="en" className={`leading-relaxed ${prefs.hindi ? "text-fg-muted" : ""}`}>{v.english}</p>}
                    </div>
                  )}
                  {v.themes.length > 0 && (
                    <p className="flex flex-wrap gap-1.5 text-xs text-fg-muted">
                      {LIFE_THEMES.filter((t) => matchesTheme(v.themes, t)).map((t) => (
                        <span key={t.id} className="rounded-full bg-fg/[0.06] px-2.5 py-1">{t.label}</span>
                      ))}
                    </p>
                  )}
                </PeacockCard>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
