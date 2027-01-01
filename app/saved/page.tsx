import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Saved" };

export default function Saved() {
  return (
    <>
      <PageHeader title="Saved" hi="सहेजे हुए" subtitle="Verses you bookmarked." />
      <div className="glass p-8 text-center">
        <p className="font-display text-xl">Nothing saved yet</p>
        <p className="mt-2 text-fg-muted">Bookmarked verses will appear here.</p>
      </div>
    </>
  );
}
