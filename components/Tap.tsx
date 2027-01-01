"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

/** Button with a haptic-style press: scales to 0.96 while held. Respects reduced motion. */
export function TapButton(props: HTMLMotionProps<"button">) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      whileTap={reduce || props.disabled ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      {...props}
    />
  );
}
