"use client";

import { SPRING } from "@/lib/motion";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

/** Button with a haptic-style press: lifts on hover and scales to 0.94 while held. Respects reduced motion. */
export function TapButton(props: HTMLMotionProps<"button">) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      whileHover={reduce || props.disabled ? undefined : { scale: 1.04 }}
      whileTap={reduce || props.disabled ? undefined : { scale: 0.94 }}
      transition={SPRING}
      {...props}
    />
  );
}
