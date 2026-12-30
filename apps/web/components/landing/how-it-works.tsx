"use client";

import { useId, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import {
  Archive,
  ArrowDownWideNarrow,
  Check,
  Code2,
  LayoutGrid,
  Link2,
  Pen,
  Pencil,
  Video,
} from "lucide-react";
import Reveal from "@/components/reveal";
import { SelectedIndicator } from "./motion-parts";
import { Initial, ReviewTag, SectionHeading, Stars, VideoStill } from "./parts";
import {
  AISHA,
  JONAH,
  MARCUS,
  SAMPLE_BRAND,
  SAMPLE_LINK,
  SPAM,
} from "./sample-data";

const STEPS = [
  {
    id: "collect",
    title: "Collect",
    summary: "Send one link and let customers answer in their own words.",
    points: [
      "Share a unique link for each space",
      "Accept text, video, or both",
      "Set your own questions, star ratings, and form theme",
    ],
    Preview: CollectPreview,
  },
  {
    id: "manage",
    title: "Manage",
    summary: "Read everything in one inbox and decide what deserves a stage.",
    points: [
      "Every submission lands in one inbox",
      "Archive, sort, and edit submissions",
      "On paid plans, AI flags spam, reads sentiment, and transcribes video for analysis",
    ],
    Preview: ManagePreview,
  },
  {
    id: "showcase",
    title: "Showcase",
    summary: "Publish the good ones wherever a buyer is making up their mind.",
    points: [
      "Publish a Wall of Love as a grid, carousel, or marquee",
      "Embed the whole wall or a single testimonial on another website",
      "Share a page for one testimonial with a potential customer",
    ],
    Preview: ShowcasePreview,
  },
] as const;

export default function HowItWorks() {
  const [step, setStep] = useState<string>("collect");
  const group = useId();

  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading title="From first ask to published proof in three steps">
            Each space has its own link, inbox, and Wall of Love.
          </SectionHeading>
        </Reveal>

        <Reveal delay={0.1} className="mt-10 sm:mt-14">
          <Tabs.Root value={step} onValueChange={setStep}>
            <Tabs.List
              aria-label="How TestiFlow works"
              className="grid grid-cols-3 border-b border-border"
            >
              {STEPS.map((item, index) => (
                <Tabs.Trigger
                  key={item.id}
                  value={item.id}
                  className="relative flex items-baseline gap-2 rounded-t-lg px-1 pb-4 pt-2 text-left font-landing text-lg font-bold tracking-[-0.02em] text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:text-foreground sm:gap-3 sm:text-3xl"
                >
                  <span className="text-sm font-semibold sm:text-lg">
                    {index + 1}.
                  </span>
                  {item.title}
                  {step === item.id && (
                    <SelectedIndicator
                      id={group}
                      className="absolute inset-x-0 -bottom-px h-[3px] bg-primary"
                    />
                  )}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            {STEPS.map(({ id, summary, points, Preview }) => (
              <Tabs.Content
                key={id}
                value={id}
                className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:data-[state=active]:animate-landing-swap motion-reduce:data-[state=active]:animate-landing-fade"
              >
                <div className="grid items-center gap-8 pt-8 lg:grid-cols-[1fr_1.45fr] lg:gap-16 lg:pt-12 [&>*]:min-w-0">
                  <div>
                    <p className="text-balance font-landing text-2xl font-semibold leading-snug tracking-[-0.015em]">
                      {summary}
                    </p>
                    <ul className="mt-6 space-y-3.5">
                      {points.map((point) => (
                        <li key={point} className="flex gap-3 leading-relaxed">
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-secondary dark:text-primary"
                            strokeWidth={3}
                            aria-hidden="true"
                          />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex min-h-[25rem] items-center justify-center rounded-3xl bg-accent p-4 sm:p-10 lg:min-h-[29rem]">
                    <Preview />
                  </div>
                </div>
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </Reveal>
      </div>
    </section>
  );
}

function CollectPreview() {
  return (
    <div className="w-full max-w-md">
      <p className="flex items-center gap-2 rounded-full bg-card px-4 py-3 text-sm font-medium">
        <Link2
          className="h-4 w-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="truncate">{SAMPLE_LINK}</span>
      </p>
      <div className="mt-3 rounded-2xl bg-card p-6 text-center sm:p-8">
        <p className="font-landing text-2xl font-bold tracking-[-0.02em]">
          How was your class?
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {SAMPLE_BRAND} would love to hear from you.
        </p>
        <ul className="mx-auto mt-5 max-w-xs space-y-2 text-left text-sm">
          <li className="rounded-lg bg-muted px-3.5 py-2.5">
            What did you make?
          </li>
          <li className="rounded-lg bg-muted px-3.5 py-2.5">
            What surprised you?
          </li>
          <li className="rounded-lg bg-muted px-3.5 py-2.5">
            Would you come back?
          </li>
        </ul>
        <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm font-medium">
          <span className="flex items-center gap-2 rounded-lg bg-secondary px-3.5 py-2.5 text-secondary-foreground">
            <Video className="h-4 w-4" aria-hidden="true" />
            Record video
          </span>
          <span className="flex items-center gap-2 rounded-lg border border-input px-3.5 py-2.5">
            <Pen className="h-4 w-4" aria-hidden="true" />
            Write text
          </span>
        </div>
      </div>
    </div>
  );
}

function ManagePreview() {
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 text-sm sm:px-5">
        <span className="font-landing text-base font-bold">Testimonials</span>
        <span className="flex items-center gap-2 rounded-lg border border-input px-3 py-1.5 font-medium">
          <ArrowDownWideNarrow className="h-4 w-4" aria-hidden="true" />
          Newest first
        </span>
      </div>
      <ul className="divide-y divide-border">
        {[MARCUS, AISHA, JONAH, SPAM].map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
          >
            <Initial name={item.name} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm font-semibold">
                {item.name}
                <ReviewTag kind={item.spam ? "spam" : item.sentiment} />
              </p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {item.quote}
              </p>
            </div>
            <span
              className="hidden items-center gap-3 text-muted-foreground sm:flex"
              aria-hidden="true"
            >
              <Pencil className="h-4 w-4" />
              <Archive className="h-4 w-4" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ShowcasePreview() {
  const outputs = [
    {
      icon: LayoutGrid,
      title: "Wall of Love",
      detail: "/hillside-pottery/wall-of-love",
    },
    { icon: Code2, title: "Embed", detail: "<iframe src=…/embed/…>" },
    {
      icon: Link2,
      title: "Testimonial page",
      detail: "/hillside-pottery/testimonial/…",
    },
  ];

  return (
    <div className="grid w-full items-center gap-3 sm:grid-cols-2 sm:gap-4">
      <div className="rounded-2xl bg-card p-5">
        <Stars count={MARCUS.rating} />
        <VideoStill
          video={MARCUS.video!}
          sizes="320px"
          className="mt-4 aspect-[4/3] rounded-lg"
        />
        <p className="mt-4 flex items-center gap-2.5 text-sm font-medium">
          <Initial name={MARCUS.name} />
          {MARCUS.name}
        </p>
      </div>
      <ul className="space-y-3">
        {outputs.map(({ icon: Icon, title, detail }) => (
          <li
            key={title}
            className="flex items-center gap-3.5 rounded-2xl bg-card p-4"
          >
            <Icon
              className="h-5 w-5 shrink-0 text-secondary dark:text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{title}</p>
              <p className="truncate text-sm text-muted-foreground">{detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
