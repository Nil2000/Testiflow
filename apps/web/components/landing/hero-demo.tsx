"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Loader2, RotateCcw, Video } from "lucide-react";
import { useMotionReduced } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import {
  FADE_SECONDS,
  QUICK_SECONDS,
  SMOOTH_OUT,
  TRAVEL_SPRING,
} from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SelectedIndicator, TextSwap } from "./motion-parts";
import { Initial, ReviewTag, Stars, WallCard } from "./parts";
import {
  ELENA,
  JONAH,
  MARCUS,
  PRIYA,
  SAMPLE_BRAND,
  SAMPLE_LINK,
  SPAM,
  type SampleTestimonial,
} from "./sample-data";

const CHECK_MS = 1100;

const PANES = [
  { id: "form", label: "Form" },
  { id: "inbox", label: "Inbox" },
  { id: "wall", label: "Wall of Love" },
] as const;

// Desktop only: on phones the panes are tabs, and a tab should open at once.
const PANE_ENTER =
  "lg:motion-safe:animate-landing-in lg:motion-reduce:animate-landing-fade";

type Pane = (typeof PANES)[number]["id"];
type Stage = "draft" | "checking" | "checked";

const ITEM_ENTER = {
  duration: FADE_SECONDS,
  ease: SMOOTH_OUT,
  layout: TRAVEL_SPRING,
};
const ITEM_EXIT = {
  opacity: 0,
  transition: { duration: QUICK_SECONDS, ease: "easeOut" },
} as const;

/**
 * One review travels through the product: send it from the form, watch it get
 * labelled in the inbox, then heart it to publish. Phones and tablets show one
 * pane at a time and follow the review; desktops show all three side by side.
 */
export default function HeroDemo() {
  const reduce = useMotionReduced();
  const [pane, setPane] = useState<Pane>("form");
  const [stage, setStage] = useState<Stage>("draft");
  const [published, setPublished] = useState<string[]>([MARCUS.id, ELENA.id]);
  const paneGroup = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const send = () => {
    setStage("checking");
    setPane("inbox");
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setStage("checked"),
      reduce ? 0 : CHECK_MS,
    );
  };

  const reset = () => {
    clearTimeout(timer.current);
    setStage("draft");
    setPublished([MARCUS.id, ELENA.id]);
    setPane("form");
  };

  const toggle = (id: string) => {
    setPublished((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [id, ...current],
    );
  };

  const sent = stage !== "draft";
  const priyaLive = published.includes(PRIYA.id);
  const inbox = [...(sent ? [PRIYA] : []), MARCUS, JONAH, SPAM];
  const wall = published
    .map((id) => [PRIYA, MARCUS, ELENA, JONAH].find((item) => item.id === id))
    .filter((item): item is SampleTestimonial => !!item)
    .slice(0, 3);

  const status = !sent
    ? "Sample data. Send the review to follow it through."
    : stage === "checking"
      ? "Checking Priya's review for spam and sentiment."
      : priyaLive
        ? "Priya's review is on the wall."
        : "Marked positive. Press the heart to publish it.";

  const paneClass = (id: Pane) =>
    cn(
      PANE_ENTER,
      "min-w-0 p-4 sm:p-5 lg:block",
      pane === id ? "block" : "hidden",
    );

  return (
    <div className="mx-auto max-w-[86rem] overflow-hidden rounded-t-[1.75rem] bg-primary px-2 pt-2 sm:rounded-t-[2.25rem] sm:px-8 sm:pt-8 lg:px-12 lg:pt-10">
      <div
        role="group"
        aria-label="Interactive product demo with sample data"
        className="mx-auto overflow-hidden rounded-t-[1.35rem] bg-card shadow-[0_-8px_48px_-12px_rgb(80_30_5/0.35)]"
      >
        <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-4 sm:px-5">
          <p className="hidden text-sm font-semibold sm:block">
            {SAMPLE_BRAND}
          </p>
          <p className="py-2 text-sm text-muted-foreground" role="status">
            <TextSwap id={status}>{status}</TextSwap>
          </p>
          <Button
            type="button"
            variant="ghost"
            onClick={reset}
            className={cn(
              "h-10 gap-1.5 px-3 transition-[opacity,visibility,background-color,transform]",
              !sent && "invisible opacity-0",
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Start over
          </Button>
        </div>

        <div className="flex gap-1 border-b border-border p-1.5 lg:hidden">
          {PANES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={pane === item.id}
              onClick={() => setPane(item.id)}
              className={cn(
                "relative min-h-10 flex-1 rounded-lg text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                pane === item.id
                  ? "text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {pane === item.id && (
                <SelectedIndicator
                  id={paneGroup}
                  className="absolute inset-0 rounded-lg bg-secondary"
                />
              )}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="grid min-h-[25rem] lg:h-[31rem] lg:grid-cols-[0.95fr_1.25fr_1fr] lg:divide-x lg:divide-border">
          <div className={cn(paneClass("form"), "[--enter-delay:400ms]")}>
            <PaneTitle title="Collection form" note={SAMPLE_LINK} />
            <div className="mt-4 rounded-xl bg-muted p-4">
              <p className="font-landing text-xl font-bold leading-tight tracking-[-0.015em]">
                How was your class?
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                What surprised you? Would you come back?
              </p>
              <Stars
                count={sent ? 0 : PRIYA.rating}
                className="mt-4 [&_svg]:h-5 [&_svg]:w-5"
              />
              <div className="mt-3 min-h-[7.25rem] rounded-lg border border-input bg-card p-3 text-sm leading-relaxed">
                <TextSwap id={sent ? "sent" : "draft"}>
                  {sent ? (
                    <span className="text-muted-foreground">
                      Thank you, Priya. Your words mean a lot to us.
                    </span>
                  ) : (
                    PRIYA.quote
                  )}
                </TextSwap>
              </div>
              <div className="mt-3 flex items-center gap-2.5 text-sm font-medium">
                <Initial name={PRIYA.name} className="bg-card" />
                {PRIYA.name}
              </div>
              <Button
                type="button"
                onClick={send}
                disabled={sent}
                className="mt-4 h-11 w-full"
              >
                <TextSwap id={sent ? "sent" : "draft"}>
                  {sent ? "Sent" : "Send testimonial"}
                </TextSwap>
              </Button>
            </div>
          </div>

          <div className={cn(paneClass("inbox"), "[--enter-delay:500ms]")}>
            <PaneTitle
              title="Inbox"
              note="Heart a review to put it on the wall"
            />
            <ul className="relative mt-2 divide-y divide-border">
              <AnimatePresence initial={false} mode="popLayout">
                {inbox.map((item) => {
                  const checking = item.id === PRIYA.id && stage === "checking";
                  return (
                    <motion.li
                      key={item.id}
                      layout={!reduce}
                      initial={{ opacity: 0, y: reduce ? 0 : -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={ITEM_EXIT}
                      transition={ITEM_ENTER}
                      className="flex gap-3 bg-card py-3.5"
                    >
                      <Initial name={item.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-semibold">
                            {item.name}
                          </span>
                          {item.video && (
                            <Video
                              className="h-3.5 w-3.5 text-muted-foreground"
                              aria-label="Video"
                            />
                          )}
                          <TextSwap
                            id={checking ? "checking" : "checked"}
                            className="inline-flex"
                          >
                            {checking ? (
                              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                <Loader2
                                  className="h-3 w-3 animate-spin motion-reduce:animate-none"
                                  aria-hidden="true"
                                />
                                Checking
                              </span>
                            ) : (
                              <ReviewTag
                                kind={item.spam ? "spam" : item.sentiment}
                              />
                            )}
                          </TextSwap>
                        </div>
                        <p
                          className={cn(
                            "mt-1 line-clamp-2 text-sm leading-relaxed",
                            item.spam && "text-muted-foreground",
                          )}
                        >
                          {item.quote}
                        </p>
                      </div>
                      {!item.spam && (
                        <HeartButton
                          name={item.name}
                          active={published.includes(item.id)}
                          invite={
                            item.id === PRIYA.id &&
                            stage === "checked" &&
                            !priyaLive
                          }
                          disabled={checking}
                          onClick={() => toggle(item.id)}
                        />
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </div>

          <div
            className={cn(
              paneClass("wall"),
              "[--enter-delay:600ms] lg:overflow-hidden lg:bg-muted/60",
            )}
          >
            <PaneTitle title="Wall of Love" note="What your visitors see" />
            <ul className="relative mt-4 grid gap-3 sm:max-lg:grid-cols-2">
              <AnimatePresence initial={false} mode="popLayout">
                {wall.map((item) => (
                  <motion.li
                    key={item.id}
                    layout={!reduce}
                    initial={{ opacity: 0, y: reduce ? 0 : -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={ITEM_EXIT}
                    transition={ITEM_ENTER}
                  >
                    <WallCard item={item} compact sizes="360px" />
                  </motion.li>
                ))}
              </AnimatePresence>
              {wall.length === 0 && (
                <li className="text-sm text-muted-foreground">
                  Nothing published yet. Heart a review in the inbox.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaneTitle({ title, note }: { title: string; note: string }) {
  return (
    <div>
      <p className="font-landing text-base font-bold">{title}</p>
      <p className="truncate text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

function HeartButton({
  name,
  active,
  invite,
  disabled,
  onClick,
}: {
  name: string;
  active: boolean;
  invite: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={`Show ${name}'s review on the Wall of Love`}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border outline-none transition-[transform,background-color,border-color,box-shadow,opacity] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring enabled:active:scale-[0.96] disabled:opacity-40",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-input hover:bg-muted",
        invite && "ring-4 ring-primary/40",
      )}
    >
      <span className="relative h-4 w-4" aria-hidden="true">
        <Heart className="absolute inset-0 h-4 w-4" />
        <Heart
          className={cn(
            "absolute inset-0 h-4 w-4 fill-current transition-[transform,opacity,filter] duration-300 [transition-timing-function:cubic-bezier(0.2,0,0,1)] motion-reduce:transition-opacity",
            active
              ? "scale-100 opacity-100 blur-0"
              : "scale-[0.25] opacity-0 blur-[4px]",
          )}
        />
      </span>
    </button>
  );
}
