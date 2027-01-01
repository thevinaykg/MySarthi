"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import GoldRipple from "@/components/GoldRipple";
import PeacockCard from "@/components/PeacockCard";
import { sankalpOfTheDay } from "@/data/sankalps";
import { useHydrated } from "@/lib/storage";
import { todayKey, useGitaStore, XP_SANKALP } from "@/store/useGitaStore";

/** One small action for today. Marking it done earns XP; the streak already counts every visit. */
export default function SankalpCard() {
  const hydrated = useHydrated();
  const today = todayKey();
  const done = useGitaStore((s) => s.sankalpDays.includes(today));
  const complete = useGitaStore((s) => s.completeSankalp);
  const [ripple, setRipple] = useState(0);
  const s = sankalpOfTheDay();
  const [c, v] = s.verse.split(".");

  return (
    <PeacockCard reveal className="mt-6 space-y-3 p-5">
      <p className="text-sm font-medium text-label">
        Today&apos;s sankalp <span lang="hi" className="font-deva text-fg-muted">· आज का संकल्प</span>
      </p>
      <p className="font-display text-2xl leading-snug">{s.en}</p>
      <p lang="hi" className="font-deva leading-relaxed text-fg-muted">{s.hi}</p>
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={!hydrated || done}
          aria-pressed={done}
          onClick={() => {
            setRipple((n) => n + 1);
            complete(today);
          }}
          className={`relative flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-medium ${done ? "bg-teal-peacock text-ivory" : "bg-marigold text-midnight"}`}
        >
          <GoldRipple trigger={ripple} />
          <Check className="size-4" aria-hidden /> {done ? "Done today" : `I'll do it · +${XP_SANKALP} XP`}
        </button>
        <Link href={`/explore/${c}/${v}`} className="text-sm text-accent underline underline-offset-4">
          From Gita {s.verse}
        </Link>
      </div>
    </PeacockCard>
  );
}
