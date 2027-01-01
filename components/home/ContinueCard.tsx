"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PeacockCard from "@/components/PeacockCard";
import ProgressRing from "@/components/ProgressRing";
import { chapters } from "@/lib/chapters";
import { useHydrated, useReadProgress } from "@/lib/storage";
import { useGitaStore } from "@/store/useGitaStore";

/** Where to pick up: the verse after the last one marked read, or the last one opened if it is still unread. */
function target(last: string, isRead: (id: string) => boolean) {
  const [ch, v] = last.split(".").map(Number);
  const c = chapters.find((x) => x.number === ch);
  if (!c) return null;
  if (!isRead(last)) return { chapter: ch, verse: v };
  if (v < c.verseCount) return { chapter: ch, verse: v + 1 };
  if (ch < 18) return { chapter: ch + 1, verse: 1 };
  return null;
}

/** Slim resume card. Appears only once the reader has opened or read something. */
export default function ContinueCard() {
  const hydrated = useHydrated();
  const last = useGitaStore((s) => s.lastVerse);
  const { isRead, readCount } = useReadProgress();
  if (!hydrated || !last) return null;
  const t = target(last, isRead);
  if (!t) return null;
  const c = chapters.find((x) => x.number === t.chapter)!;
  const read = readCount(t.chapter);

  return (
    <PeacockCard reveal hoverGlow className="mb-5">
      <Link href={`/explore/${t.chapter}/${t.verse}`} className="flex items-center gap-3 p-3 pr-4 transition-transform active:scale-[0.98]">
        <ProgressRing value={read / c.verseCount} size={44} stroke={3} label={`${read} of ${c.verseCount} verses read in chapter ${t.chapter}`}>
          <span className="font-display text-base text-accent">{t.chapter}</span>
        </ProgressRing>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-label">Continue your journey</span>
          <span className="block truncate text-sm">
            Chapter {t.chapter}, verse {t.verse} · {c.title.en}
          </span>
        </span>
        <ArrowRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
      </Link>
    </PeacockCard>
  );
}
