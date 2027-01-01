import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import JourneyList from "@/components/JourneyList";
import ChapterGrid from "@/components/ChapterGrid";

export const metadata: Metadata = { title: "Explore" };

export default function Explore() {
  return (
    <>
      <PageHeader title="Explore" hi="अध्याय" subtitle="All 18 chapters and 701 verses of the Bhagavad Gita." />
      <JourneyList />
      <ChapterGrid />
      <p className="mt-6 text-xs text-fg-muted">
        Sanskrit text with Swami Sivananda&apos;s English translation; plain-words lines and Hindi meanings from Gita Daily (gitadaily.org).
      </p>
    </>
  );
}
