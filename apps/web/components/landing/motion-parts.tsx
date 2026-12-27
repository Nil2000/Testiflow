"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMotionReduced } from "@/components/reveal";
import { QUICK_SECONDS, TRAVEL_SPRING } from "@/lib/motion";

/** Swaps short text in place. `id` changes when the text should swap. */
export function TextSwap({
  id,
  children,
  className = "block",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useMotionReduced();
  const hidden = (y: number) =>
    reduce ? { opacity: 0 } : { opacity: 0, y, filter: "blur(2px)" };

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={id}
        className={className}
        initial={hidden(4)}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={hidden(-4)}
        transition={{ duration: QUICK_SECONDS, ease: "easeOut" }}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}

/** Marks the selected option and travels to the next one. One `id` per group. */
export function SelectedIndicator({
  id,
  className,
}: {
  id: string;
  className: string;
}) {
  const reduce = useMotionReduced();
  return (
    <motion.span
      layoutId={id}
      className={className}
      transition={reduce ? { duration: 0 } : TRAVEL_SPRING}
      aria-hidden="true"
    />
  );
}
