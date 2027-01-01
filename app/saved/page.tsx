"use client";

import { TapButton } from "@/components/Tap";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { getVerse } from "@/lib/verses";
import { useBookmarks } from "@/lib/storage";
import type { Verse } from "@/types/verse";

export default function Saved() {
  const { ids, toggle } = useBookmarks();
  const [verses, setVerses] = useState<Record<string, Verse>>({});

  useEffect(() => {
    ids.forEach((id) => {
      if (verses[id]) return;
      const [c, v] = id.split(".").map(Number);
      getVerse(c, v).then((found) => found && setVerses((prev) => ({ ...prev, [id]: found })));
    });
  }, [ids, verses]);

  return (
    <>
      <PageHeader title="Saved" hi="सहेजे हुए" subtitle="Verses you bookmarked." />
      {ids.length === 0 ? (
        <div className="glass p-8 text-center">
          <p className="font-display text-xl">Nothing saved yet</p>
          <p className="mt-2 text-fg-muted">Tap the heart on a verse to keep it here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {ids.map((id) => {
            const v = verses[id];
            return (
              <li key={id} className="glass flex items-start gap-3 p-4">
                <Link href={`/explore/${id.split(".")[0]}/${id.split(".")[1]}`} className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-widest text-label uppercase">Chapter {id.split(".")[0]} · Verse {id.split(".")[1]}</p>
                  {v ? (
                    <>
                      <p className="font-deva mt-2 line-clamp-2 whitespace-pre-line">{v.sanskrit}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-fg-muted">{v.english}</p>
                    </>
                  ) : (
                    <div className="mt-2 space-y-2" aria-hidden><div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-2/3" /></div>
                  )}
                </Link>
                <TapButton onClick={() => toggle(id)} aria-label={`Remove ${id} from saved`} className="grid size-10 shrink-0 place-items-center rounded-full bg-fg/10">
                  <Heart className="size-5 fill-rose-500 text-rose-500" />
                </TapButton>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
