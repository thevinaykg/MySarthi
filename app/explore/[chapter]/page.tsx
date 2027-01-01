import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { chapters } from "@/lib/chapters";
import { getChapter, versesByChapter } from "@/lib/verses";

type Props = { params: Promise<{ chapter: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => chapters.map((c) => ({ chapter: String(c.number) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getChapter(Number((await params).chapter));
  return { title: c ? `Chapter ${c.number} · ${c.title.en}` : "Chapter" };
}

export default async function ChapterPage({ params }: Props) {
  const n = Number((await params).chapter);
  const chapter = getChapter(n);
  if (!chapter) notFound();
  const verses = await versesByChapter(n);

  return (
    <>
      <Link href="/explore" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-muted">
        <ChevronLeft className="size-4" /> All chapters
      </Link>
      <PageHeader title={`Chapter ${n}`} hi={chapter.name.hi} subtitle={`${chapter.title.en} · ${verses.length} verses`} />
      <ol className="space-y-2">
        {verses.map((v) => (
          <li key={v.id}>
            <Link href={`/explore/${n}/${v.verse}`} className="glass flex gap-3 p-4 transition active:scale-[0.99]">
              <span className="font-display w-9 shrink-0 text-sm font-semibold text-marigold-light">{v.verse}</span>
              <div className="min-w-0">
                <p className="font-deva truncate text-base">{v.sanskrit.split("\n")[0]}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-fg-muted">{v.takeaway.en || v.english}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
