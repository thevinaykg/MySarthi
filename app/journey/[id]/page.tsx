import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import JourneyView from "@/components/JourneyView";
import { getJourney, JOURNEYS } from "@/data/journeys";
import { getVerse } from "@/lib/verses";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => JOURNEYS.map((j) => ({ id: j.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const j = getJourney((await params).id);
  return { title: j?.title ?? "Journey" };
}

export default async function JourneyPage({ params }: Props) {
  const journey = getJourney((await params).id);
  if (!journey) notFound();
  const verses = await Promise.all(
    journey.days.map((d) => {
      const [c, v] = d.verse.split(".").map(Number);
      return getVerse(c, v);
    }),
  );
  if (verses.some((v) => !v)) notFound();
  return (
    <>
      <Link href="/explore" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-muted">
        <ChevronLeft className="size-4" /> Explore
      </Link>
      <JourneyView journey={journey} verses={verses.map((v) => v!)} />
    </>
  );
}
