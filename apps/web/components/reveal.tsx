"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useIsClient } from "@/hooks/useIsClient";
import { ENTER_SECONDS, FADE_SECONDS, SMOOTH_OUT } from "@/lib/motion";

// False during SSR and hydration so the first paint matches, then true when
// the user prefers reduced motion.
export function useMotionReduced() {
  const ready = useIsClient();
  const prefers = useReducedMotion() === true;
  return ready && prefers;
}

type Props = {
  children: ReactNode;
  /** Seconds. Use steps of 0.1 for items that enter together. */
  delay?: number;
  className?: string;
};

/** Enters once, when scrolled into view. Reduced motion gets a plain fade. */
export default function Reveal({ children, delay = 0, className }: Props) {
  const reduce = useMotionReduced();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        // A leftover filter would keep the element on its own layer.
        transitionEnd: { filter: "none" },
      }}
      viewport={{ once: true, margin: "-80px" }}
      transition={
        reduce
          ? {
              duration: 0,
              opacity: { duration: FADE_SECONDS, ease: "easeOut" },
            }
          : { duration: ENTER_SECONDS, delay, ease: SMOOTH_OUT }
      }
    >
      {children}
    </motion.div>
  );
}
