import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Offline" };

export default function Offline() {
  return (
    <>
      <PageHeader title="You're offline" hi="ऑफ़लाइन" subtitle="This page isn't saved on your device yet." />
      <div className="glass p-6">
        <p>Chapters and verses you have already opened still work. Reconnect to load anything new.</p>
      </div>
    </>
  );
}
