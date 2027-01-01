"use client";

import { useState } from "react";
import Link from "next/link";
import PeacockCard from "@/components/PeacockCard";
import ProgressRing from "@/components/ProgressRing";
import { chapters } from "@/lib/chapters";
import themeCounts from "@/lib/chapterThemes.json";
import { LIFE_THEMES } from "@/lib/themes";
import { TOTAL_VERSES } from "@/lib/verses";
import { useReadProgress } from "@/lib/storage";
import ThemePills from "@/components/ThemePills";

const counts = themeCounts as Record<string, Record<string, number>>;

export default function ChapterGrid() {
  const { readCount, total } = useReadProgress();
  const [themeId, setThemeId] = useState<string | null>(null);
  const theme = LIFE_THEMES.find((t) => t.id === themeId) ?? null;
  const shown = theme ? chapters.filter((c) => counts[c.number]?.[theme.id]) : chapters;

  return (
    <>
      <p className="mb-4 flex items-center justify-between text-sm">
        <span className="text-fg-muted">Your journey</span>
        <span>
          {total} of {TOTAL_VERSES} verses read
        </span>
      </p>
      <ThemePills value={themeId} onChange={setThemeId} label="Filter chapters by life theme" className="-mx-5 mb-4 px-5" />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => {
          const read = readCount(c.number);
          const n = theme ? counts[c.number][theme.id] : 0;
          return (
            <li key={c.number}>
              <PeacockCard reveal className="h-full">
                <Link
                  href={theme ? `/explore/${c.number}?theme=${theme.id}` : `/explore/${c.number}`}
                  className="flex h-full items-center gap-4 p-4 transition-transform active:scale-[0.97]"
                >
                  <ProgressRing value={read / c.verseCount} size={60} label={`${read} of ${c.verseCount} verses read`}>
                    <span className="font-display text-xl text-accent">{c.number}</span>
                  </ProgressRing>
                  <div className="min-w-0">
                    <p className="font-deva truncate text-lg leading-relaxed">{c.name.sa}</p>
                    <p className="truncate text-sm text-fg-muted">{c.title.en}</p>
                    <p className="text-sm text-fg-muted">
                      {theme ? `${n} verse${n === 1 ? "" : "s"} on ${theme.label.toLowerCase()}` : read > 0 ? `${read}/${c.verseCount} read` : `${c.verseCount} verses`}
                    </p>
                  </div>
                </Link>
              </PeacockCard>
            </li>
          );
        })}
      </ul>
    </>
  );
}
