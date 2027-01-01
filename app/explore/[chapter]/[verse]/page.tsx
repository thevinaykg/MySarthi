import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TrackVerse from "@/components/TrackVerse";
import VerseCard from "@/components/VerseCard";
import { chapters } from "@/lib/chapters";
import { getVerse } from "@/lib/verses";

type Props = { params: Promise<{ chapter: string; verse: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  chapters.flatMap((c) =>
    Array.from({ length: c.verseCount }, (_, i) => ({ chapter: String(c.number), verse: String(i + 1) })),
  );

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chapter, verse } = await params;
  return { title: `Gita ${chapter}.${verse}` };
}

/** Previous / next verse, crossing chapter boundaries. */
function neighbours(ch: number, v: number) {
  const c = chapters.find((x) => x.number === ch)!;
  const prev = v > 1 ? { chapter: ch, verse: v - 1 } : ch > 1 ? { chapter: ch - 1, verse: chapters[ch - 2].verseCount } : null;
  const next = v < c.verseCount ? { chapter: ch, verse: v + 1 } : ch < 18 ? { chapter: ch + 1, verse: 1 } : null;
  return { prev, next };
}

export default async function VersePage({ params }: Props) {
  const p = await params;
  const ch = Number(p.chapter);
  const vn = Number(p.verse);
  const verse = await getVerse(ch, vn);
  if (!verse) notFound();
  const { prev, next } = neighbours(ch, vn);

  return (
    <>
      <Link href={`/explore/${ch}`} className="mb-3 inline-flex items-center gap-1 text-sm text-fg-muted">
        <ChevronLeft className="size-4" /> Chapter {ch}
      </Link>
      <TrackVerse id={verse.id} />
      <VerseCard verse={verse} />
      <nav className="mt-4 flex items-center justify-between gap-3 text-sm" aria-label="Verse navigation">
        {prev ? (
          <Link href={`/explore/${prev.chapter}/${prev.verse}`} className="glass flex items-center gap-1 px-4 py-2.5">
            <ChevronLeft className="size-4" /> {prev.chapter}.{prev.verse}
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/explore/${next.chapter}/${next.verse}`} className="glass flex items-center gap-1 px-4 py-2.5">
            {next.chapter}.{next.verse} <ChevronRight className="size-4" />
          </Link>
        ) : <span />}
      </nav>
    </>
  );
}
