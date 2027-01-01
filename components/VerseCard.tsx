"use client";

import { motion } from "motion/react";
import type { Verse } from "@/types/verse";

export default function VerseCard({ verse, showLife = true }: { verse: Verse; showLife?: boolean }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className="glass glass-glow space-y-5 p-6"
    >
      <p className="text-xs font-semibold tracking-widest text-marigold-light uppercase">
        Chapter {verse.chapter} · Verse {verse.verse}
      </p>
      <p className="font-deva text-2xl leading-relaxed whitespace-pre-line">{verse.sanskrit}</p>
      <p className="text-sm text-accent italic whitespace-pre-line">{verse.transliteration}</p>
      <div className="space-y-3 border-t border-(--glass-border) pt-4">
        <p className="font-deva leading-relaxed">{verse.hindi}</p>
        <p className="leading-relaxed text-fg-muted">{verse.english}</p>
      </div>
      {showLife && (verse.takeaway.en || verse.takeaway.hi) && (
        <div className="rounded-2xl bg-marigold/15 p-4 ring-1 ring-marigold/30">
          <p className="mb-1 text-xs font-semibold tracking-widest text-marigold-light uppercase">Life takeaway</p>
          {verse.takeaway.en && <p className="text-sm leading-relaxed">{verse.takeaway.en}</p>}
          {verse.takeaway.hi && <p className="font-deva mt-2 text-sm leading-relaxed text-fg-muted">{verse.takeaway.hi}</p>}
        </div>
      )}
      {verse.commentary && (
        <details className="group text-sm">
          <summary className="cursor-pointer text-xs font-semibold tracking-widest text-marigold-light uppercase select-none">
            Reflection
          </summary>
          <p className="mt-2 leading-relaxed text-fg-muted">{verse.commentary}</p>
        </details>
      )}
    </motion.article>
  );
}
