"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Wind } from "lucide-react";
import { FEELINGS, type Feeling } from "@/data/feelings";

/** "How are you feeling today?" A chip row; the chosen feeling's lead line from Krishna appears beneath it. */
export default function FeelingsPicker({ value, onChange }: { value: Feeling | null; onChange: (f: Feeling | null) => void }) {
  return (
    <section aria-labelledby="feel-h" className="mt-6">
      <h2 id="feel-h" className="font-display text-xl">
        How are you feeling today? <span lang="hi" className="font-deva text-base text-fg-muted">आज कैसा लग रहा है?</span>
      </h2>
      <div role="group" aria-label="Choose a feeling" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {FEELINGS.map((f) => {
          const on = value?.id === f.id;
          return (
            <motion.button
              key={f.id}
              type="button"
              aria-pressed={on}
              whileTap={{ scale: 0.95 }}
              onClick={() => onChange(on ? null : f)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${on ? "bg-marigold text-midnight" : "glass text-fg"}`}
            >
              {f.label}
            </motion.button>
          );
        })}
      </div>
      <div aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          {value && (
            <motion.div
              key={value.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-3 rounded-2xl bg-marigold/[0.08] p-4"
            >
              <p className="leading-relaxed">{value.lead.en}</p>
              <p lang="hi" className="font-deva mt-1 text-sm leading-relaxed text-fg-muted">{value.lead.hi}</p>
              {value.breathe && (
                <Link href="/meditate" className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-fg/10 px-4 text-sm font-medium">
                  <Wind className="size-4" aria-hidden /> One-minute breathing
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
