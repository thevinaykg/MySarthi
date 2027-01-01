import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { chapters } from "@/lib/chapters";
import { versesByChapter } from "@/lib/verses";

export const metadata: Metadata = { title: "Explore" };

export default function Explore() {
  return (
    <>
      <PageHeader title="Explore" hi="अध्याय" subtitle="All 18 chapters of the Bhagavad Gita." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {chapters.map((c) => {
          const available = versesByChapter(c.number).length;
          return (
            <li key={c.number} className="glass flex items-center gap-4 p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-peacock/25 font-display text-lg font-semibold text-accent ring-1 ring-teal-peacock-light/40">
                {c.number}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{c.title.en}</p>
                <p className="font-deva truncate text-sm text-fg-muted">{c.name.hi}</p>
                <p className="text-xs text-fg-muted">
                  {c.verseCount} verses{available ? ` · ${available} available` : ""}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
