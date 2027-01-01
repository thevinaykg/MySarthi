"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import PeacockCard from "./PeacockCard";
import KrishnaAvatar from "./KrishnaAvatar";
import KrishnaMouth from "./KrishnaMouth";
import { useSpeechActivity } from "@/lib/speech";

/** Four fixed dust motes (no Math.random, so server and client render identically). */
const PARTICLES = [
  { left: 24, size: 3, delay: 0, duration: 9 },
  { left: 46, size: 2, delay: 2.4, duration: 11 },
  { left: 68, size: 3, delay: 4.8, duration: 10 },
  { left: 84, size: 2, delay: 1.2, duration: 12 },
];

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
    <PeacockCard tilt hoverGlow role="region" aria-label="Krishna" className={`glass-glow ${className}`} data-speaking={speaking}>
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
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-midnight/60 to-transparent" />
      </motion.div>

      {/* Breathing halo: three concentric golden-teal rings that swell together, faster and brighter while speaking */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[4%] flex w-[62%] items-center justify-center mix-blend-screen sm:right-[22%] sm:w-[40%]">
        {[1, 0.72, 0.46].map((scale, i) => (
          <motion.span
            key={i}
            className="absolute aspect-square rounded-full [background:radial-gradient(circle,rgba(233,168,76,0.30),rgba(43,138,126,0.16)_55%,transparent_72%)]"
            style={{ width: `${scale * 100}%` }}
            animate={
              reduce
                ? { opacity: speaking ? 0.7 : 0.4 }
                : { opacity: speaking ? [0.5, 0.95, 0.5] : [0.22, 0.45, 0.22], scale: speaking ? [1, 1.12, 1] : [0.96, 1.05, 0.96] }
            }
            transition={reduce ? { duration: 0.3 } : { duration: speaking ? 1.8 : 7, delay: i * 0.5, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
          />
        ))}
      </div>

      {/* Dust motes */}
      {!reduce && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              className="absolute bottom-0 rounded-full bg-marigold-light"
              style={{ left: `${p.left}%`, width: p.size, height: p.size }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.32, 0], y: -200 - i * 24, x: (i % 2 ? 1 : -1) * 12 }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeOut" }}
            />
          ))}
        </div>
      )}

      {/* Speaking pulse: expanding rings from the figure */}
      {speaking && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-end pr-[18%]">
          {reduce ? (
            <span className="size-40 rounded-full ring-1 ring-marigold/40" />
          ) : (
            [0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute size-32 rounded-full ring-1 ring-marigold/40"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 2.1, delay: i * 0.7, repeat: Infinity, ease: "easeOut" }}
              />
            ))
          )}
        </div>
      )}
    </PeacockCard>
  );
}
