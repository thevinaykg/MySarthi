"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Bookmark } from "lucide-react";
import GoldRipple from "@/components/GoldRipple";
import { useBookmarks } from "@/lib/storage";

/** Bookmark toggle with a golden ripple when a verse is saved. */
export default function BookmarkButton({ id, className = "" }: { id: string; className?: string }) {
  const { isBookmarked, toggle } = useBookmarks();
  const [ripple, setRipple] = useState(0);
  const saved = isBookmarked(id);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 180, damping: 24 }}
      onClick={() => {
        if (!saved) setRipple((n) => n + 1);
        toggle(id);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${id} from saved` : `Save ${id}`}
      className={`relative grid size-10 place-items-center rounded-full bg-fg/[0.07] ${className}`}
    >
      <GoldRipple trigger={ripple} />
      <Bookmark className={`size-5 transition-colors ${saved ? "fill-marigold text-marigold" : "text-fg-muted"}`} />
    </motion.button>
  );
}
