"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { TapButton } from "@/components/Tap";
import { shareVerseCard, type CardLang } from "@/lib/shareCard";
import type { Verse } from "@/types/verse";

/** One-tap share of the verse as an image card (WhatsApp and others via the share sheet, else a download). */
export default function ShareVerseButton({ verse, lang }: { verse: Verse; lang: CardLang }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  return (
    <TapButton
      aria-label="Share this verse as an image"
      disabled={state === "busy"}
      onClick={async () => {
        setState("busy");
        try {
          const r = await shareVerseCard(verse, lang);
          setState(r === "cancelled" ? "idle" : "done");
          if (r !== "cancelled") setTimeout(() => setState("idle"), 2000);
        } catch {
          setState("idle");
        }
      }}
      className="grid size-10 place-items-center rounded-full bg-fg/10"
    >
      {state === "done" ? <Check className="size-4 text-marigold" /> : <Share2 className="size-4" />}
    </TapButton>
  );
}
