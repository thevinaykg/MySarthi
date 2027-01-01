"use client";

import { TapButton } from "@/components/Tap";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Heart } from "lucide-react";
import ProgressRing from "@/components/ProgressRing";
import { LIFE_THEMES, matchesTheme } from "@/lib/themes";
import { useBookmarks, useReadProgress, useReaderPrefs, type ReaderPrefs } from "@/lib/storage";
import type { Verse } from "@/types/verse";

const TOGGLES: { key: keyof ReaderPrefs; label: string }[] = [
  { key: "translit", label: "Transliteration" },
  { key: "hindi", label: "हिन्दी" },
  { key: "english", label: "English" },
];

const chip = (on: boolean) =>
  `h-9 shrink-0 rounded-full px-3.5 text-sm font-medium ${on ? "bg-marigold text-midnight" : "bg-fg/10 text-fg"}`;

export default function ChapterReader({ chapter, verses }: { chapter: number; verses: Verse[] }) {
  const { prefs, toggle: togglePref } = useReaderPrefs();
  const { isRead, toggle: toggleRead, readCount } = useReadProgress();
  const { isBookmarked, toggle: toggleBookmark } = useBookmarks();
  const [themeId, setThemeId] = useState<string | null>(null);

  const theme = LIFE_THEMES.find((t) => t.id === themeId) ?? null;
  // Only offer themes that actually occur in this chapter.
  const available = useMemo(() => LIFE_THEMES.filter((t) => verses.some((v) => matchesTheme(v.themes, t))), [verses]);
  const shown = useMemo(() => (theme ? verses.filter((v) => matchesTheme(v.themes, theme)) : verses), [verses, theme]);
  const read = readCount(chapter);

  return (
    <div>
      <div className="glass mb-4 flex items-center gap-3 p-3">
        <ProgressRing value={read / verses.length} size={44} stroke={3}>
          <span className="text-[11px] font-semibold">{Math.round((read / verses.length) * 100)}%</span>
        </ProgressRing>
        <p className="text-sm text-fg-muted">
          <span className="font-medium text-fg">{read}</span> of {verses.length} verses read
        </p>
      </div>

      <div className="sticky top-[4.25rem] z-20 -mx-5 mb-4 space-y-2 bg-bg/70 px-5 py-2 backdrop-blur-xl">
        <div role="group" aria-label="Show in verses" className="flex gap-2 overflow-x-auto">
          {TOGGLES.map((t) => (
            <TapButton key={t.key} aria-pressed={prefs[t.key]} onClick={() => togglePref(t.key)} className={chip(prefs[t.key])}>
              {t.label}
            </TapButton>
          ))}
        </div>
        <div role="group" aria-label="Filter by life theme" className="flex gap-2 overflow-x-auto pb-1">
          <TapButton aria-pressed={!theme} onClick={() => setThemeId(null)} className={chip(!theme)}>
            All
          </TapButton>
          {available.map((t) => (
            <TapButton key={t.id} aria-pressed={themeId === t.id} onClick={() => setThemeId(themeId === t.id ? null : t.id)} className={chip(themeId === t.id)}>
              {t.label}
            </TapButton>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="glass p-6 text-center text-fg-muted">No verses with this theme in this chapter.</p>
      ) : (
        <ol className="space-y-3">
          {shown.map((v) => {
            const done = isRead(v.id);
            const saved = isBookmarked(v.id);
            return (
              <li key={v.id} id={`v${v.verse}`} className={`glass space-y-3 p-4 transition ${done ? "opacity-70" : ""}`}>
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/explore/${chapter}/${v.verse}`} className="text-xs font-semibold tracking-widest text-label uppercase">
                    {chapter}.{v.verse}
                  </Link>
                  <div className="flex items-center gap-1.5">
                    <TapButton
                      onClick={() => toggleBookmark(v.id)}
                      aria-pressed={saved}
                      aria-label={saved ? `Remove ${v.id} from saved` : `Save ${v.id}`}
                      className="grid size-10 place-items-center rounded-full bg-fg/10"
                    >
                      <Heart className={`size-5 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
                    </TapButton>
                    <TapButton
                      onClick={() => toggleRead(v.id)}
                      aria-pressed={done}
                      className={`flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ${done ? "bg-teal-peacock text-white" : "bg-fg/10"}`}
                    >
                      <Check className="size-4" /> {done ? "Read" : "Mark read"}
                    </TapButton>
                  </div>
                </div>
                <p className="font-deva text-xl leading-relaxed whitespace-pre-line">{v.sanskrit}</p>
                {prefs.translit && <p className="text-sm text-accent italic whitespace-pre-line">{v.transliteration}</p>}
                {(prefs.hindi || prefs.english) && (
                  <div className="space-y-2 border-t border-(--glass-border) pt-3">
                    {prefs.hindi && <p lang="hi" className="font-deva leading-relaxed">{v.hindi}</p>}
                    {prefs.english && <p lang="en" className={`leading-relaxed ${prefs.hindi ? "text-fg-muted" : ""}`}>{v.english}</p>}
                  </div>
                )}
                {v.themes.length > 0 && (
                  <p className="flex flex-wrap gap-1.5 text-[11px] text-fg-muted">
                    {LIFE_THEMES.filter((t) => matchesTheme(v.themes, t)).map((t) => (
                      <span key={t.id} className="rounded-full bg-fg/10 px-2 py-0.5">{t.label}</span>
                    ))}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
