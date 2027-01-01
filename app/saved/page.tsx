"use client";

import { TapButton } from "@/components/Tap";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Heart, Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { getVerse } from "@/lib/verses";
import { useBookmarks } from "@/lib/storage";
import { shareVerseCard, type CardLang } from "@/lib/shareCard";
import type { Verse } from "@/types/verse";

export default function Saved() {
  const { ids, toggle } = useBookmarks();
  const [verses, setVerses] = useState<Record<string, Verse>>({});
  const [lang, setLang] = useState<CardLang>("en");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    ids.forEach((id) => {
      if (verses[id]) return;
      const [c, v] = id.split(".").map(Number);
      getVerse(c, v).then((found) => found && setVerses((prev) => ({ ...prev, [id]: found })));
    });
  }, [ids, verses]);

  const share = async (v: Verse) => {
    setBusy(v.id);
    setNotice("");
    try {
      const r = await shareVerseCard(v, lang);
      if (r === "downloaded") setNotice(`Card for ${v.id} saved to your downloads.`);
    } catch {
      setNotice("Could not create the card on this device. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader title="Saved" hi="सहेजे हुए" subtitle="Verses you bookmarked. Turn any into a card to share." />
      {ids.length === 0 ? (
        <div className="glass p-8 text-center">
          <p className="font-display text-xl">Nothing saved yet</p>
          <p className="mt-2 text-fg-muted">Tap the heart on a verse to keep it here.</p>
          <Link href="/explore" className="mt-4 inline-block rounded-full bg-marigold px-5 py-2.5 text-sm font-medium text-midnight">
            Explore chapters
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3 text-sm">
            <span className="text-fg-muted">Card language</span>
            <div role="group" aria-label="Card language" className="grid grid-cols-2 rounded-full bg-fg/10 p-1">
              {(["en", "hi"] as const).map((l) => (
                <TapButton key={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={`h-8 rounded-full px-4 font-medium ${lang === l ? "bg-marigold text-midnight" : "text-fg-muted"}`}>
                  {l === "en" ? "English" : "हिन्दी"}
                </TapButton>
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">{notice}</p>
          {notice && <p aria-hidden className="mb-3 text-sm text-accent">{notice}</p>}
          {/* Masonry via CSS columns: cards keep their natural height. */}
          <ul className="columns-1 gap-3 sm:columns-2 xl:columns-3 [&>li]:mb-3 [&>li]:break-inside-avoid">
            {ids.map((id) => {
              const v = verses[id];
              const [c, n] = id.split(".");
              return (
                <li key={id} className="glass space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <Link href={`/explore/${c}/${n}`} className="text-xs font-semibold tracking-widest text-label uppercase">
                      Chapter {c} · Verse {n}
                    </Link>
                    <TapButton onClick={() => toggle(id)} aria-label={`Remove ${id} from saved`} className="grid size-10 place-items-center rounded-full bg-fg/10">
                      <Heart className="size-5 fill-rose-500 text-rose-500" />
                    </TapButton>
                  </div>
                  {v ? (
                    <>
                      <p className="font-deva text-lg leading-relaxed whitespace-pre-line">{v.sanskrit}</p>
                      <p className="text-sm leading-relaxed text-fg-muted">{lang === "hi" ? v.hindi : v.english}</p>
                      <TapButton
                        onClick={() => share(v)}
                        disabled={busy === v.id}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-marigold text-sm font-semibold text-midnight transition active:scale-[0.98] disabled:opacity-60"
                      >
                        {busy === v.id ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                        Share as image card
                      </TapButton>
                    </>
                  ) : (
                    <div className="h-24 animate-pulse rounded bg-fg/10" aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
