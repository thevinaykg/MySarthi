"use client";

import Link from "next/link";
import ProgressRing from "@/components/ProgressRing";
import { chapters } from "@/lib/chapters";
import { TOTAL_VERSES } from "@/lib/verses";
import { useReadProgress } from "@/lib/storage";

export default function ChapterGrid() {
  const { readCount, total } = useReadProgress();

  return (
    <>
      <p className="glass mb-4 flex items-center justify-between px-4 py-3 text-sm">
        <span className="text-fg-muted">Your journey</span>
        <span className="font-medium">
          {total} of {TOTAL_VERSES} verses read
        </span>
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {chapters.map((c) => {
          const read = readCount(c.number);
          return (
            <li key={c.number}>
              <Link href={`/explore/${c.number}`} className="glass flex h-full items-center gap-4 p-4 transition active:scale-[0.98]">
                <ProgressRing value={read / c.verseCount} size={60} label={`${read} of ${c.verseCount} verses read`}>
                  <span className="font-display text-lg font-semibold text-accent">{c.number}</span>
                </ProgressRing>
                <div className="min-w-0">
                  <p className="font-deva truncate text-lg leading-snug">{c.name.sa}</p>
                  <p className="truncate text-sm text-fg-muted">{c.title.en}</p>
                  <p className="text-xs text-fg-muted">
                    {read > 0 ? `${read}/${c.verseCount} read` : `${c.verseCount} verses`}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
