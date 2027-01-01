"use client";

import { useState } from "react";
import { Check, Lock } from "lucide-react";
import GoldRipple from "@/components/GoldRipple";
import PageHeader from "@/components/PageHeader";
import PeacockCard from "@/components/PeacockCard";
import VerseReader from "@/components/VerseReader";
import type { Journey } from "@/data/journeys";
import { useHydrated } from "@/lib/storage";
import { useGitaStore, XP_JOURNEY_DAY } from "@/store/useGitaStore";
import type { Verse } from "@/types/verse";

/** One journey: a row of day chips, and the chosen day's verse, reflection and small action. */
export default function JourneyView({ journey, verses }: { journey: Journey; verses: Verse[] }) {
  const hydrated = useHydrated();
  const done = useGitaStore((s) => s.journeyDone[journey.id]) ?? [];
  const complete = useGitaStore((s) => s.completeJourneyDay);
  const total = journey.days.length;
  const firstOpen = Math.min(done.length + 1, total);
  const [picked, setPicked] = useState<number | null>(null);
  const [ripple, setRipple] = useState(0);
  const day = picked ?? (hydrated ? firstOpen : 1);
  const d = journey.days[day - 1];
  const finished = done.length >= total;
  const unlocked = (n: number) => n === 1 || done.includes(n - 1) || done.includes(n);

  return (
    <>
      <PageHeader title={journey.title} hi={journey.hi} subtitle={journey.blurb.en} />
      <div role="group" aria-label="Days" className="mb-5 grid grid-cols-7 gap-1.5">
        {journey.days.map((_, i) => {
          const n = i + 1;
          const ok = unlocked(n);
          const isDone = done.includes(n);
          return (
            <button
              key={n}
              type="button"
              disabled={!ok}
              aria-label={`Day ${n}${isDone ? ", done" : !ok ? ", locked" : ""}`}
              aria-current={n === day ? "step" : undefined}
              onClick={() => setPicked(n)}
              className={`grid h-11 place-items-center rounded-full text-sm font-medium ${n === day ? "bg-marigold text-midnight" : isDone ? "bg-teal-peacock text-ivory" : "bg-fg/[0.07]"} ${ok ? "" : "opacity-50"}`}
            >
              {isDone ? <Check className="size-4" aria-hidden /> : ok ? n : <Lock className="size-3.5" aria-hidden />}
            </button>
          );
        })}
      </div>

      <p className="mb-3 text-sm text-fg-muted">
        Day {day} of {total}
        {finished && " · Journey complete"}
      </p>
      <VerseReader key={verses[day - 1].id} verse={verses[day - 1]} />

      <PeacockCard className="mt-4 space-y-4 p-5">
        <div>
          <p className="text-sm font-medium text-label">Reflect</p>
          <p className="mt-1 leading-relaxed">{d.reflect.en}</p>
          <p lang="hi" className="font-deva mt-1 text-sm leading-relaxed text-fg-muted">{d.reflect.hi}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-label">Today&apos;s action</p>
          <p className="mt-1 leading-relaxed">{d.act.en}</p>
          <p lang="hi" className="font-deva mt-1 text-sm leading-relaxed text-fg-muted">{d.act.hi}</p>
        </div>
        <button
          type="button"
          disabled={!hydrated || done.includes(day)}
          onClick={() => {
            setRipple((n) => n + 1);
            complete(journey.id, day);
            if (day < total) setPicked(day + 1);
          }}
          className={`relative flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-medium ${done.includes(day) ? "bg-teal-peacock text-ivory" : "bg-marigold text-midnight"}`}
        >
          <GoldRipple trigger={ripple} />
          <Check className="size-4" aria-hidden /> {done.includes(day) ? "Day complete" : `Mark day complete · +${XP_JOURNEY_DAY} XP`}
        </button>
      </PeacockCard>
    </>
  );
}
