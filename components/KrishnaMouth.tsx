"use client";

import { useEffect, useRef } from "react";
import { mouthLevel } from "@/lib/mouth";

/**
 * A soft, painted-looking mouth that opens over the still artwork. It sits at the artwork's own coordinates
 * (see `MOUTH` in KrishnaCenterpiece) and is driven every frame by `mouthLevel()`, never by React state.
 */
export default function KrishnaMouth({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!active) {
      el.style.opacity = "0";
      return;
    }
    let raf = 0;
    const loop = (now: number) => {
      const l = mouthLevel(now);
      el.style.opacity = l > 0.03 ? "1" : "0";
      el.style.transform = `translate(-50%, -50%) scale(${1 + l * 0.12}, ${0.15 + l * 0.95})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute"
      style={{
        left: "64.1%",
        top: "35.5%",
        width: "2.1%",
        aspectRatio: "3 / 1.5",
        opacity: 0,
        transform: "translate(-50%, -50%) scaleY(0.15)",
        borderRadius: "50%",
        // Warm dark interior with a soft lip-coloured edge so it blends with the painted lips.
        background: "radial-gradient(ellipse at 50% 40%, #4a1820 0%, #6b2a30 50%, #b86f72 100%)",
        boxShadow: "0 0 3px 1px rgb(120 40 50 / 0.35)",
        willChange: "transform, opacity",
      }}
    />
  );
}
