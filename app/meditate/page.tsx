import type { Metadata } from "next";
import Breathe from "@/components/Breathe";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "One-minute breathing" };

export default function Meditate() {
  return (
    <>
      <PageHeader title="Breathe" hi="श्वास" subtitle="One minute to settle the mind, with a verse at the end." />
      <Breathe />
    </>
  );
}
