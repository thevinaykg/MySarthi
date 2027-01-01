"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from "motion/react";

const REST = { x: 140, y: 48 };
const SPRING = { stiffness: 180, damping: 24 };

type Props = Omit<HTMLMotionProps<"div">, "children"> & {
  children?: ReactNode;
  /** Fade and rise into view the first time the card scrolls on screen. */
  reveal?: boolean;
};

/**
 * Glass surface with an iridescent sheen that follows the pointer, like light moving across peacock barbs.
 * The pointer position lives in motion values and is written straight into the gradient, so moving the mouse
 * never re-renders React. Touch-only devices and reduced-motion users get a calm static sheen instead.
 */
export default function PeacockCard({ reveal = false, className = "", children, onPointerMove, onPointerLeave, ...rest }: Props) {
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

  return (
    <motion.div
      {...rest}
      className={`glass relative isolate overflow-hidden ${className}`}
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
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        mouseX.set(REST.x);
        mouseY.set(REST.y);
      }}
    >
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: sheen }} />
      {children}
    </motion.div>
  );
}
