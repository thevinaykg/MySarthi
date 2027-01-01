"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Download, Loader2, Share2 } from "lucide-react";
import BookmarkButton from "@/components/BookmarkButton";
import PageHeader from "@/components/PageHeader";
import PeacockCard from "@/components/PeacockCard";
import { getVerse } from "@/lib/verses";
import { useBookmarks, useHydrated } from "@/lib/storage";
import { downloadVerseCard, shareVerseCard, type CardLang } from "@/lib/shareCard";
import type { Verse } from "@/types/verse";

const canShareFiles = () => typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] });

export default function Saved() {
  const { ids } = useBookmarks();
  const hydrated = useHydrated();
  const [verses, setVerses] = useState<Record<string, Verse>>({});
  const [lang, setLang] = useState<CardLang>("en");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const shareable = useSyncExternalStore(() => () => {}, canShareFiles, () => false);

  useEffect(() => {
    ids.forEach((id) => {
      if (verses[id]) return;
      const [c, v] = id.split(".").map(Number);
      getVerse(c, v).then((found) => found && setVerses((prev) => ({ ...prev, [id]: found })));
    });
  }, [ids, verses]);

  const run = async (v: Verse, action: "download" | "share") => {
    setBusy(v.id);
    setNotice("");
    try {
      if (action === "download") {
        await downloadVerseCard(v, lang);
        setNotice(`Quote card for ${v.id} saved to your downloads.`);
      } else if ((await shareVerseCard(v, lang)) === "downloaded") {
        setNotice(`Quote card for ${v.id} saved to your downloads. Its link was copied, so paste it when you share.`);
      }
    } catch {
      setNotice("Could not create the card on this device. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader title="Saved" hi="सहेजे हुए" subtitle="Verses you bookmarked. Turn any into a quote card to share." />
      {!hydrated ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-hidden>
          <div className="skeleton h-56" />
          <div className="skeleton h-56" />
        </div>
      ) : ids.length === 0 ? (
        <PeacockCard className="p-8 text-center">
          <p className="font-display text-2xl">Nothing saved yet</p>
          <p className="mt-2 text-fg-muted">Tap the bookmark on a verse to keep it here.</p>
          <Link href="/explore" className="mt-4 inline-flex h-11 items-center rounded-full bg-marigold px-6 text-sm font-medium text-midnight">
            Explore chapters
          </Link>
        </PeacockCard>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3 text-sm">
            <span className="text-fg-muted">Card language</span>
            <div role="group" aria-label="Card language" className="relative grid grid-cols-2 rounded-full bg-fg/[0.07] p-1">
              {(["en", "hi"] as const).map((l) => (
                <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={`relative h-8 rounded-full px-4 font-medium ${lang === l ? "text-midnight" : "text-fg-muted"}`}>
                  {lang === l && <motion.span layoutId="card-lang" className="absolute inset-0 rounded-full bg-marigold" transition={{ type: "spring", stiffness: 180, damping: 24 }} />}
                  <span className="relative">{l === "en" ? "English" : "हिन्दी"}</span>
                </button>
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">{notice}</p>
          {notice && <p aria-hidden className="mb-3 text-sm text-accent">{notice}</p>}
          <ul className="grid gap-3 sm:grid-cols-2">
            {ids.map((id) => {
              const v = verses[id];
              const [c, n] = id.split(".");
              return (
                <li key={id}>
                  <PeacockCard reveal className="flex h-full flex-col gap-3 p-4">
                    <div className="flex items-center justify-between">
                      <Link href={`/explore/${c}/${n}`} className="text-sm font-medium text-label">
                        Chapter {c} · Verse {n}
                      </Link>
                      <BookmarkButton id={id} />
                    </div>
                    {v ? (
                      <>
                        <p className="font-deva text-lg leading-relaxed whitespace-pre-line">{v.sanskrit}</p>
                        <p lang={lang} className={`text-sm leading-relaxed text-fg-muted ${lang === "hi" ? "font-deva" : ""}`}>{lang === "hi" ? v.hindi : v.english}</p>
                        <div className="mt-auto flex gap-2 pt-1">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => run(v, "download")}
                            disabled={busy === v.id}
                            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-teal-peacock text-sm font-medium text-ivory disabled:opacity-60"
                          >
                            {busy === v.id ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                            Download quote card
                          </motion.button>
                          {shareable && (
                            <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => run(v, "share")} disabled={busy === v.id} aria-label={`Share quote card for ${v.id}`} className="grid size-11 place-items-center rounded-full bg-fg/[0.07] disabled:opacity-60">
                              <Share2 className="size-4" />
                            </motion.button>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="skeleton h-24" aria-hidden />
                    )}
                  </PeacockCard>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
