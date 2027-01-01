"use client";

import Link from "next/link";
import { Route } from "lucide-react";
import PeacockCard from "@/components/PeacockCard";
import { JOURNEYS } from "@/data/journeys";
import { useGitaStore } from "@/store/useGitaStore";

/** Guided 7-day paths, shown at the top of Explore. */
export default function JourneyList() {
  const done = useGitaStore((s) => s.journeyDone);
  return (
    <section aria-labelledby="journeys-h" className="mb-8">
      <h2 id="journeys-h" className="font-display text-xl">
        Guided journeys <span lang="hi" className="font-deva text-base text-fg-muted">· यात्राएँ</span>
      </h2>
      <p className="mt-1 text-sm text-fg-muted">Seven days, one verse a day, with a reflection and one small action.</p>
      <ul className="-mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {JOURNEYS.map((j) => {
          const n = done[j.id]?.length ?? 0;
          return (
            <li key={j.id} className="w-64 shrink-0 snap-start sm:w-auto">
              <PeacockCard hoverGlow className="h-full">
                <Link href={`/journey/${j.id}`} className="flex h-full flex-col gap-2 p-4 transition-transform active:scale-[0.98]">
                  <span className="grid size-9 place-items-center rounded-full bg-teal-peacock/30 text-accent"><Route className="size-4" aria-hidden /></span>
                  <span className="font-display text-xl leading-tight">{j.title}</span>
                  <span lang="hi" className="font-deva text-sm text-fg-muted">{j.hi}</span>
                  <span className="text-sm leading-relaxed text-fg-muted">{j.blurb.en}</span>
                  <span className="mt-auto pt-1 text-sm text-label">{n === 0 ? "Start" : n >= j.days.length ? "Completed" : `Day ${n} of ${j.days.length} done`}</span>
                </Link>
              </PeacockCard>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
