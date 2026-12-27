"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { THEME_CHOICES } from "@/components/theme-constant";
import { FADE_SECONDS } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PICKS = ["minty", "coral-sunset", "oceanic", "midnight"];
const THEMES = THEME_CHOICES.filter((theme) => PICKS.includes(theme.value));

/** Uses the real form themes, so the preview matches what a space can look like. */
export default function FormThemePreview() {
  const [selected, setSelected] = useState(THEMES[0]);

  return (
    <div>
      <div
        className={cn(
          "relative isolate flex min-h-[27rem] overflow-hidden flex-col items-center justify-between gap-6 rounded-3xl p-4 sm:p-7",
        )}
      >
        {/* Gradients cannot transition, so each theme fades in over the last. */}
        <AnimatePresence initial={false}>
          <motion.div
            key={selected.value}
            className={cn("absolute inset-0 -z-10", selected.bg)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            // Holds underneath until the new one covers it, so nothing shows through.
            exit={{ opacity: 0.99 }}
            transition={{ duration: FADE_SECONDS, ease: "easeOut" }}
            aria-hidden="true"
          />
        </AnimatePresence>
        <div
          className={cn(
            "my-auto w-full max-w-sm rounded-2xl p-6 transition-colors duration-[250ms] ease-out",
            selected.textClass,
          )}
          style={{ backgroundColor: selected.mainContainerBg }}
        >
          <p className="font-landing text-2xl font-bold tracking-[-0.02em]">
            Tell us about your class
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            <li>What did you make?</li>
            <li>What would you tell a friend?</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium">
            <span
              className={cn(
                "rounded-lg px-3.5 py-2.5 transition-colors duration-[250ms] ease-out text-white",
                selected.primaryButtonColor,
              )}
            >
              Record video
            </span>
            <span
              className={cn(
                "rounded-lg px-3.5 py-2.5 transition-colors duration-[250ms] ease-out",
                selected.secondaryButtonColor,
              )}
            >
              Write text
            </span>
          </div>
        </div>
        <div
          className="flex max-w-xs flex-wrap justify-center gap-1.5"
          role="group"
          aria-label="Preview a form theme"
        >
          {THEMES.map((theme) => {
            const active = theme.value === selected.value;
            return (
              <button
                key={theme.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(theme)}
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-full border-2 px-2.5 text-sm font-medium outline-none transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-white bg-primary-foreground text-white"
                    : "border-transparent bg-white text-primary-foreground hover:bg-white/80",
                )}
              >
                <span
                  className="h-5 w-5 rounded-full border border-black/10"
                  style={{
                    background: `linear-gradient(135deg, ${theme.colorPalette[0]} 50%, ${theme.colorPalette[1]} 50%)`,
                  }}
                  aria-hidden="true"
                />
                {theme.label}
              </button>
            );
          })}
        </div>
      </div>
      <h3 className="mt-7 font-landing text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">
        A form that sounds like you
      </h3>
      <p className="mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">
        Write your own questions, turn star ratings on or off, pick a theme, and
        finish with your own thank-you page.
      </p>
    </div>
  );
}
