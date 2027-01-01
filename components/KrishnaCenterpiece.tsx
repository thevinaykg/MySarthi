"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import KrishnaAvatar from "./KrishnaAvatar";
import KrishnaMouth from "./KrishnaMouth";
import { useSpeechActivity } from "@/lib/speech";

/** Fixed positions so server and client render identically (no Math.random). */
const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  left: 6 + ((i * 37) % 88),
  size: 2 + (i % 3),
  delay: (i * 0.55) % 6,
  duration: 6 + (i % 5),
}));

type Props = {
  /** Drives the pulsing rings, brighter aura and the flute notes. */
  speaking?: boolean;
  /**
   * Slot for richer media later (Lottie player, Rive canvas, looping <video>). When given it replaces the
   * artwork; the glass card, aura and particles stay around it.
   */
  media?: ReactNode;
  /** Artwork in /public. If it fails to load we fall back to the vector KrishnaAvatar. */
  imageSrc?: string;
  className?: string;
};

export default function KrishnaCenterpiece({ speaking: speakingProp = false, media, imageSrc = "/krishna/krishna.jpg", className = "" }: Props) {
  const reduce = useReducedMotion();
  const global = useSpeechActivity();
  const speaking = speakingProp || global;
  const talking = speaking;
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      aria-label="Krishna"
      className={`glass glass-glow relative isolate overflow-hidden ${className}`}
      data-speaking={speaking}
    >
      {/* Breathing aura behind the artwork */}
      <motion.div
        aria-hidden
        className="absolute -right-10 top-0 -z-10 size-72 rounded-full bg-marigold/40 blur-3xl"
        animate={reduce ? { opacity: speaking ? 0.8 : 0.5 } : { opacity: speaking ? [0.6, 1, 0.6] : [0.35, 0.6, 0.35], scale: speaking ? [1, 1.25, 1] : [0.95, 1.08, 0.95] }}
        transition={reduce ? { duration: 0.3 } : { duration: speaking ? 1.6 : 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="relative aspect-[4/3] w-full overflow-hidden [container-type:size] sm:aspect-[16/9]"
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        {media ? (
          <div className="absolute inset-0 flex items-center justify-center">{media}</div>
        ) : imageFailed ? (
          <div className="absolute inset-0 flex items-center justify-center py-4">
            <div className="w-40 sm:w-52">
              <KrishnaAvatar speaking={speaking} />
            </div>
          </div>
        ) : (
          /* The stage reproduces object-cover by hand so the mouth overlay can use the artwork's own percentages. */
          <div
            className="absolute aspect-[1344/756] [--px:0.72] sm:[--px:0.5]"
            style={{
              width: "max(100cqw, calc(100cqh * 1344 / 756))",
              left: "calc((100cqw - max(100cqw, calc(100cqh * 1344 / 756))) * var(--px))",
              top: 0,
            }}
          >
            <Image
              src={imageSrc}
              alt="Krishna seated on a golden chariot, gesturing to an open Gita as glowing Sanskrit letters rise"
              fill
              priority
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover"
              onError={() => setImageFailed(true)}
            />
            <KrishnaMouth active={talking && !reduce} />
          </div>
        )}
        {/* Soft fade into the glass below the art */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-midnight/70 to-transparent" />
      </motion.div>

      {/* Golden aura particles */}
      {!reduce && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="absolute bottom-0 rounded-full bg-marigold-light shadow-[0_0_8px_2px_rgb(251_191_36/0.7)]"
              style={{ left: `${p.left}%`, width: p.size, height: p.size }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.9, 0], y: -240 - (i % 4) * 30, x: (i % 2 ? 1 : -1) * 14 }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeOut" }}
            />
          ))}
        </div>
      )}

      {/* Speaking pulse: expanding rings from the figure */}
      {speaking && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-end pr-[18%]">
          {reduce ? (
            <span className="size-40 rounded-full ring-2 ring-marigold-light/70" />
          ) : (
            [0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute size-32 rounded-full ring-2 ring-marigold-light/60"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 2.1, delay: i * 0.7, repeat: Infinity, ease: "easeOut" }}
              />
            ))
          )}
        </div>
      )}
    </section>
  );
}
