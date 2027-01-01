"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from "motion/react";

const REST = { x: 140, y: 48 };
const SPRING = { stiffness: 180, damping: 24 };

type Props = Omit<HTMLMotionProps<"div">, "children"> & {
  children?: ReactNode;
  /** Fade and rise into view the first time the card scrolls on screen. */
  reveal?: boolean;
  /** Gentle 3D tilt (max ±2.5°) that follows the pointer. Fine pointers only. */
  tilt?: boolean;
  /** Soft golden glow while hovered. */
  hoverGlow?: boolean;
};

/**
 * Glass surface with an iridescent sheen that follows the pointer, like light moving across peacock barbs.
 * The pointer position lives in motion values and is written straight into the gradient, so moving the mouse
 * never re-renders React. Touch-only devices and reduced-motion users get a calm static sheen instead.
 */
export default function PeacockCard({ reveal = false, tilt = false, hoverGlow = false, style, className = "", children, onPointerMove, onPointerLeave, ...rest }: Props) {
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const mouseX = useMotionValue(REST.x);
  const mouseY = useMotionValue(REST.y);
  const x = useSpring(mouseX, SPRING);
  const y = useSpring(mouseY, SPRING);
  const sheen = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, rgba(43, 138, 126, 0.16), rgba(233, 168, 76, 0.06) 40%, transparent 75%)`;
  const tracking = fine && !reduce;

  const tiltX = useSpring(0, SPRING);
  const tiltY = useSpring(0, SPRING);

  return (
    <motion.div
      {...rest}
      className={`glass relative isolate overflow-hidden ${className}`}
      style={tilt && tracking ? { ...style, rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 } : style}
      whileHover={hoverGlow && !reduce ? { boxShadow: "0 0 44px -14px rgba(233, 168, 76, 0.3)" } : rest.whileHover}
      initial={reveal && !reduce ? { opacity: 0, y: 14 } : undefined}
      whileInView={reveal && !reduce ? { opacity: 1, y: 0 } : undefined}
      viewport={reveal ? { once: true, margin: "0px 0px -8% 0px" } : undefined}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!tracking || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - r.left);
        mouseY.set(e.clientY - r.top);
        if (tilt) {
          tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 5);
          tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 5);
        }
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        mouseX.set(REST.x);
        mouseY.set(REST.y);
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: sheen }} />
      {children}
    </motion.div>
  );
}
