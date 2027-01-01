"use client";

import BookmarkButton from "@/components/BookmarkButton";
import PeacockCard from "@/components/PeacockCard";
import type { Verse } from "@/types/verse";

export default function VerseCard({ verse, showLife = true }: { verse: Verse; showLife?: boolean }) {
  return (
    <PeacockCard className="glass-strong space-y-5 p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-label">
          Chapter {verse.chapter} · Verse {verse.verse}
        </p>
        <BookmarkButton id={verse.id} />
      </div>
      <p className="font-deva text-2xl leading-relaxed whitespace-pre-line">{verse.sanskrit}</p>
      <p className="text-sm text-accent italic whitespace-pre-line">{verse.transliteration}</p>
      <div className="space-y-3 pt-1">
        <p className="font-deva leading-relaxed">{verse.hindi}</p>
        <p className="leading-relaxed text-fg-muted">{verse.english}</p>
        {verse.translationNote && <p className="text-xs text-fg-muted/70 italic">{verse.translationNote}</p>}
      </div>
      {showLife && (verse.takeaway.en || verse.takeaway.hi) && (
        <div className="rounded-2xl bg-marigold/[0.08] p-4">
          <p className="mb-1 text-sm font-medium text-label">Life takeaway</p>
          {verse.takeaway.en && <p className="text-sm leading-relaxed">{verse.takeaway.en}</p>}
          {verse.takeaway.hi && <p className="font-deva mt-2 text-sm leading-relaxed text-fg-muted">{verse.takeaway.hi}</p>}
        </div>
      )}
      {verse.commentary && (
        <details className="group text-sm">
          <summary className="cursor-pointer text-sm font-medium text-label select-none">
            Reflection
          </summary>
          <p className="mt-2 leading-relaxed text-fg-muted">{verse.commentary}</p>
        </details>
      )}
    </PeacockCard>
  );
}
