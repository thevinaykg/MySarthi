"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Bookmark } from "lucide-react";
import GoldRipple from "@/components/GoldRipple";
import { SPRING } from "@/lib/motion";
import { useBookmarks } from "@/lib/storage";

/** Bookmark toggle with a golden ripple when a verse is saved. */
export default function BookmarkButton({ id, className = "" }: { id: string; className?: string }) {
  const { isBookmarked, toggle } = useBookmarks();
  const [ripple, setRipple] = useState(0);
  const saved = isBookmarked(id);
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      transition={SPRING}
      onClick={() => {
        if (!saved) setRipple((n) => n + 1);
        toggle(id);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${id} from saved` : `Save ${id}`}
      className={`relative grid size-10 place-items-center rounded-full bg-fg/[0.07] ${className}`}
    >
      <GoldRipple trigger={ripple} />
      <motion.span key={ripple} className="grid place-items-center" animate={ripple ? { scale: [1, 1.35, 1] } : undefined} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <Bookmark className={`size-5 transition-[fill,color] duration-300 ${saved ? "fill-marigold text-marigold" : "text-fg-muted"}`} />
      </motion.span>
    </motion.button>
  );
}
