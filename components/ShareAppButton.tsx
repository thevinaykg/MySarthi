"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { TapButton } from "@/components/Tap";
import { SITE_URL, shareMessage } from "@/lib/site";

/** Shares MySarthi itself: a message with a tappable link, else copies the link. */
export default function ShareAppButton() {
  const [copied, setCopied] = useState(false);
  const text = shareMessage("Read the Bhagavad Gita with MySarthi, in Hindi and English.", SITE_URL);
  return (
    <TapButton
      onClick={async () => {
        try {
          if (navigator.share) {
            await navigator.share({ title: "MySarthi", text });
            return;
          }
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch { /* cancelled */ }
      }}
      className="inline-flex items-center gap-2 text-accent underline underline-offset-4"
    >
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copied ? "Link copied" : "Share MySarthi"}
    </TapButton>
  );
}
