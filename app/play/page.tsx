import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Play" };

export default function Play() {
  return (
    <>
      <PageHeader title="Play" hi="खेल" subtitle="Learn the Gita through playful games." />
      <div className="glass glass-glow p-8 text-center">
        <p className="font-display text-xl">Games are coming soon</p>
        <p className="mt-2 text-fg-muted">Verse matching, fill-in-the-blank and more.</p>
      </div>
    </>
  );
}
