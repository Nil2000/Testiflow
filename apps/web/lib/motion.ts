/**
 * One motion scale for the marketing page. Tailwind's `ease-smooth` is the same
 * curve as SMOOTH_OUT. CSS counterparts of the entrances are in
 * tailwind.config.ts (`landing-in`, `landing-swap`).
 */
export const SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;

/** Text leaving or arriving in place. */
export const QUICK_SECONDS = 0.15;
/** Icon and theme cross-fades. */
export const FADE_SECONDS = 0.25;
/** First entrance of a section. */
export const ENTER_SECONDS = 0.5;

/** Anything that travels between two places. */
export const TRAVEL_SPRING = {
  type: "spring",
  duration: 0.4,
  bounce: 0,
} as const;
