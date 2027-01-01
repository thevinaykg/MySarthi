import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { chapters } from "@/lib/chapters";

export const metadata: Metadata = { title: "Explore" };

export default function Explore() {
  return (
    <>
      <PageHeader title="Explore" hi="अध्याय" subtitle="All 18 chapters and 701 verses of the Bhagavad Gita." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {chapters.map((c) => (
          <li key={c.number}>
            <Link href={`/explore/${c.number}`} className="glass flex items-center gap-4 p-4 transition active:scale-[0.98]">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-peacock/25 font-display text-lg font-semibold text-accent ring-1 ring-teal-peacock-light/40">
                {c.number}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{c.title.en}</p>
                <p className="font-deva truncate text-sm text-fg-muted">{c.name.hi}</p>
                <p className="text-xs text-fg-muted">{c.verseCount} verses</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-fg-muted">
        Sanskrit text with Swami Sivananda&apos;s English translation; plain-words lines and Hindi meanings from Gita Daily (gitadaily.org).
      </p>
    </>
  );
}
