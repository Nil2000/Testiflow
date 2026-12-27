"use client";

import { useRef, useState } from "react";
import { useInView } from "motion/react";
import { ChoiceGroup } from "./choice-group";
import { TextSwap } from "./motion-parts";

const PAGES = [
  { value: "form", label: "Collection page" },
  { value: "wall", label: "Wall of Love" },
] as const;

type PageId = (typeof PAGES)[number]["value"];

const DAYS = [
  { short: "M", name: "Monday" },
  { short: "T", name: "Tuesday" },
  { short: "W", name: "Wednesday" },
  { short: "T", name: "Thursday" },
  { short: "F", name: "Friday" },
  { short: "S", name: "Saturday" },
  { short: "S", name: "Sunday" },
];
const VIEWS: Record<PageId, number[]> = {
  form: [12, 18, 9, 22, 31, 27, 15],
  wall: [34, 41, 38, 52, 47, 60, 44],
};
const MAX = 60;

export default function AnalyticsPreview() {
  const [page, setPage] = useState<PageId>("wall");
  const views = VIEWS[page];
  const chart = useRef<HTMLUListElement>(null);
  const seen = useInView(chart, { once: true, margin: "-80px" });
  const total = views.reduce((sum, value) => sum + value, 0);

  return (
    <div>
      <div className="flex min-h-[27rem] flex-col rounded-3xl border border-border p-5 sm:p-7">
        <ChoiceGroup
          label="Page"
          hideLabel
          options={PAGES}
          value={page}
          onChange={setPage}
        />
        <p className="mt-6 font-landing text-5xl font-bold tabular-nums tracking-[-0.03em]">
          <TextSwap id={page}>{total}</TextSwap>
        </p>
        <p className="text-sm text-muted-foreground">
          page views, last 7 days (sample data)
        </p>
        <ul
          ref={chart}
          className="mt-auto flex h-44 items-stretch gap-2 pt-6 sm:gap-3"
          aria-label="Sample page views by day"
        >
          {DAYS.map((day, index) => (
            <li
              key={day.name}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <span className="sr-only">{`${day.name}: ${views[index]} views`}</span>
              <span className="flex w-full flex-1 items-end" aria-hidden="true">
                {/* clip-path instead of height or scale: no layout work, round corners stay round. */}
                <span
                  className="h-full w-full bg-secondary dark:bg-primary transition-[clip-path] duration-500 ease-smooth motion-reduce:transition-none"
                  style={{
                    clipPath: `inset(${seen ? 100 - (views[index] / MAX) * 100 : 100}% 0 0 0 round 6px)`,
                  }}
                />
              </span>
              <span
                className="text-xs text-muted-foreground"
                aria-hidden="true"
              >
                {day.short}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <h3 className="mt-7 font-landing text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">
        See what gets attention
      </h3>
      <p className="mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">
        Track page views on your collection page and your Wall of Love. Included
        with Professional and Enterprise.
      </p>
    </div>
  );
}
