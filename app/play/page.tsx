import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PlayHub from "@/components/PlayHub";

export const metadata: Metadata = { title: "Play" };

export default function Play() {
  return (
    <>
      <PageHeader title="Play" hi="खेल" subtitle="Learn the Gita through playful games." />
      <PlayHub />
    </>
  );
}
