"use client";

import { useEffect } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import Mandala from "@/components/Mandala";
import PeacockFeather from "@/components/PeacockFeather";
import { useAmbientEnergy } from "@/lib/ambient";

/* Fixed, deterministic layouts so server and client render the same markup. */
const FEATHERS = [
  { side: "left", top: "10%", size: "clamp(5rem, 9vw, 8.5rem)", depth: 16, rot: -14, opacity: 0.3, dur: 11, color: "text-accent" },
  { side: "right", top: "42%", size: "clamp(5.5rem, 10vw, 9.5rem)", depth: -22, rot: 16, opacity: 0.26, dur: 13, color: "text-marigold" },
  { side: "left", top: "70%", size: "clamp(4rem, 7vw, 6.5rem)", depth: 10, rot: -8, opacity: 0.2, dur: 15, color: "text-accent" },
] as const;

const FIREFLIES = Array.from({ length: 12 }, (_, i) => ({
  left: 4 + ((i * 53) % 92),
  size: 3 + (i % 4),
  dur: 16 + ((i * 7) % 13),
  delay: -((i * 5.3) % 22),
  dx: (i % 2 ? 1 : -1) * (14 + (i % 5) * 8),
  o: 0.18 + (i % 4) * 0.05,
  teal: i % 3 === 0,
}));

/** Pointer position as -1..1 spring values, written without re-rendering React. */
function usePointerParallax() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 60, damping: 20 });
  const y = useSpring(py, { stiffness: 60, damping: 20 });
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, px, py]);
  return { x, y };
}

function Feather({ f, x, y }: { f: (typeof FEATHERS)[number]; x: MotionValue<number>; y: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const tx = useTransform(x, (v) => v * f.depth);
  const ty = useTransform(y, (v) => v * f.depth);
  return (
    <motion.div
      className={`absolute ${f.color} ${f.side === "left" ? "-left-2 md:left-[9%]" : "-right-2 md:right-[1.5%]"}`}
      style={{ top: f.top, width: f.size, x: tx, y: ty, opacity: f.opacity }}
    >
      <motion.div
        style={{ rotate: f.rot, transformOrigin: "50% 100%" }}
        animate={reduce ? undefined : { rotate: [f.rot - 3, f.rot + 3, f.rot - 3], y: [-10, 10, -10] }}
        transition={{ duration: f.dur, repeat: Infinity, ease: "easeInOut" }}
      >
        <PeacockFeather className="w-full" />
      </motion.div>
    </motion.div>
  );
}

/**
 * Page-wide atmosphere: two cross-fading theme gradients, slowly drifting colour fields and, on the Home screen
 * (`scene="full"`), floating peacock feathers with pointer parallax and rising fireflies. Everything is
 * pointer-events-none and static under prefers-reduced-motion.
 */
export default function AmbientPeacockBackground({ scene = "full", glyphs = false }: { scene?: "calm" | "full"; glyphs?: boolean }) {
  const reduce = useReducedMotion();
  const { x, y } = usePointerParallax();

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="bg-layer-dark absolute inset-0" />
      <div className="bg-layer-light absolute inset-0" />
      <div className="ambient-a absolute -top-1/4 -left-1/4 size-[70vmax] rounded-full opacity-[0.14] [background:radial-gradient(circle,var(--accent-2),transparent_65%)] [.light_&]:opacity-[0.1]" />
      <div className="ambient-b absolute -right-1/4 -bottom-1/4 size-[60vmax] rounded-full opacity-[0.14] [background:radial-gradient(circle,var(--accent),transparent_62%)]" />
      <div className="ambient-a absolute top-1/3 right-0 size-[34vmax] rounded-full opacity-[0.1] [background:radial-gradient(circle,#c98c9b,transparent_65%)]" />

      {scene === "full" && (
        <>
          {FEATHERS.map((f, i) => (
            <Feather key={i} f={f} x={x} y={y} />
          ))}
          {!reduce &&
            FIREFLIES.map((p, i) => (
              <span
                key={i}
                className="firefly absolute -bottom-4 rounded-full"
                style={
                  {
                    left: `${p.left}%`,
                    width: p.size,
                    height: p.size,
                    background: p.teal ? "var(--accent)" : "var(--accent-2)",
                    boxShadow: `0 0 ${p.size * 3}px ${p.size}px ${p.teal ? "rgb(95 192 178 / 0.35)" : "rgb(233 168 76 / 0.4)"}`,
                    "--d": `${p.dur}s`,
                    "--delay": `${p.delay}s`,
                    "--dx": `${p.dx}px`,
                    "--o": p.o,
                  } as React.CSSProperties
                }
              />
            ))}
          {/* Screens without a hero aura get the drifting syllables here, along the margins */}
          {glyphs && !reduce && <FloatingGlyphs margins />}
        </>
      )}
    </div>
  );
}

const GLYPHS = [
  { g: "ॐ", left: "-4%", top: "62%", delay: 0, dur: 9 },
  { g: "शं", left: "96%", top: "48%", delay: 3, dur: 10 },
  { g: "धी", left: "4%", top: "20%", delay: 5.5, dur: 11 },
  { g: "श्री", left: "90%", top: "14%", delay: 8, dur: 9.5 },
];

/**
 * Sits behind the hero card: a slowly turning mandala that speeds up and glows while Krishna speaks or after
 * Seek Guidance, a golden pulse radiating outwards, and a few sacred syllables that drift up and come into focus.
 */
export function HeroAura() {
  const reduce = useReducedMotion();
  const { energized, speaking } = useAmbientEnergy();
  const rotation = useMotionValue(0);
  const speed = useMotionValue(5); // degrees per second: ~72 s per turn at rest

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const target = energized ? 26 : 5;
    speed.set(speed.get() + (target - speed.get()) * Math.min(1, delta / 700));
    rotation.set((rotation.get() + (speed.get() * delta) / 1000) % 360);
  });

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <motion.div
        className="absolute top-1/2 left-1/2 aspect-square w-[calc(100%+2.5rem)] -translate-x-1/2 -translate-y-1/2 text-marigold lg:w-[125%]"
        style={{ rotate: rotation }}
        animate={{ opacity: energized ? 0.34 : 0.15 }}
        transition={{ duration: 1.2 }}
      >
        <Mandala className="size-full" />
      </motion.div>

      {speaking && !reduce && (
        <motion.span
          key="pulse"
          className="absolute top-1/2 left-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full [background:radial-gradient(circle,rgba(233,168,76,0.35),rgba(43,138,126,0.12)_50%,transparent_70%)]"
          initial={{ scale: 0.7, opacity: 0.35 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      {!reduce && <FloatingGlyphs />}
    </div>
  );
}

/** Faint sacred syllables that drift up and come into focus. `margins` spreads them along the viewport edges. */
function FloatingGlyphs({ margins = false }: { margins?: boolean }) {
  return (
    <>
      {GLYPHS.map((g, i) => (
          <motion.span
            key={g.g}
            lang="sa"
            className="font-deva absolute text-3xl text-marigold sm:text-4xl"
            style={margins ? { left: ["8%", "88%", "5%", "92%"][i], top: ["70%", "62%", "32%", "26%"][i] } : { left: g.left, top: g.top }}
            initial={{ opacity: 0, y: 0, filter: "blur(8px)" }}
            animate={{ opacity: [0, 0.32, 0.32, 0], y: [0, -30, -70, -110], filter: ["blur(8px)", "blur(0px)", "blur(0px)", "blur(5px)"] }}
            transition={{ duration: g.dur, delay: g.delay, repeat: Infinity, repeatDelay: 5, ease: "easeInOut", times: [0, 0.3, 0.7, 1] }}
          >
            {g.g}
          </motion.span>
      ))}
    </>
  );
}
