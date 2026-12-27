"use client";

import { useState } from "react";
import Reveal, { useMotionReduced } from "@/components/reveal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Label } from "@/components/ui/label";
import { Marquee } from "@/components/ui/marquee";
import { Switch } from "@/components/ui/switch";
import { WALL_OF_LOVE_LAYOUTS } from "@/lib/constants";
import type { WallOfLoveStyle } from "@/lib/wall-of-love-settings";
import { cn } from "@/lib/utils";
import { ChoiceGroup } from "./choice-group";
import { SectionHeading, WallCard } from "./parts";
import { SAMPLE_BRAND, WALL_SAMPLES } from "./sample-data";

const LAYOUTS: { value: WallOfLoveStyle; label: string }[] =
  WALL_OF_LOVE_LAYOUTS.map(({ value, label }) => ({ value, label }));

export default function WallShowcase() {
  const [layout, setLayout] = useState<WallOfLoveStyle>("list");
  const [showRating, setShowRating] = useState(true);

  return (
    <section
      id="wall-of-love"
      className="landing-dark scroll-mt-16 overflow-hidden bg-secondary px-4 py-20 text-secondary-foreground sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            title="Give your best reviews a home of their own"
            className="[&_p]:text-white/75"
          >
            Publish a Wall of Love at its own link. Pick a layout, write the
            headline, and send people there.
          </SectionHeading>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <ChoiceGroup
              label="Wall layout"
              hideLabel
              tone="dark"
              options={LAYOUTS}
              value={layout}
              onChange={setLayout}
            />
            <div className="flex min-h-11 items-center gap-2.5">
              <Switch
                id="landing-wall-ratings"
                checked={showRating}
                onCheckedChange={setShowRating}
                className="data-[state=unchecked]:bg-white/25"
              />
              <Label
                htmlFor="landing-wall-ratings"
                className="cursor-pointer text-white"
              >
                Star ratings
              </Label>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.1} className="mt-12 sm:mt-16">
        <p className="text-center font-landing text-xl font-semibold sm:text-2xl">
          What people say about {SAMPLE_BRAND}
        </p>
        <p className="mt-1 text-center text-sm text-white/70">
          Sample wall. Yours will hold your customers&apos; words.
        </p>
        <div
          key={layout}
          className="mt-8 motion-safe:animate-landing-swap motion-reduce:animate-landing-fade"
        >
          {layout === "list" && <GridWall showRating={showRating} />}
          {layout === "carousel" && <CarouselWall showRating={showRating} />}
          {layout === "infiniteScrollHorizontal" && (
            <MarqueeWall showRating={showRating} />
          )}
        </div>
      </Reveal>
    </section>
  );
}

function GridWall({ showRating }: { showRating: boolean }) {
  // Same column split as the published wall: deal cards across in order.
  const columns = [0, 1, 2].map((column) =>
    WALL_SAMPLES.filter((_, index) => index % 3 === column),
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3 md:gap-5">
      {columns.map((items, column) => (
        <div key={column} className="flex flex-col gap-4 md:gap-5">
          {items.map((item, index) => (
            <WallCard
              key={item.id}
              item={item}
              showRating={showRating}
              // Seven stacked cards is a lot of scrolling on a phone.
              className={cn(index > 1 && "max-md:hidden")}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function CarouselWall({ showRating }: { showRating: boolean }) {
  return (
    <div className="mx-auto max-w-6xl">
      <Carousel opts={{ align: "start" }} aria-label="Sample testimonials">
        <CarouselContent>
          {WALL_SAMPLES.map((item) => (
            <CarouselItem
              key={item.id}
              className="basis-[88%] sm:basis-1/2 lg:basis-1/3"
            >
              <WallCard item={item} showRating={showRating} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-6 flex justify-center gap-3 text-foreground">
          <CarouselPrevious className="static h-11 w-11 translate-y-0" />
          <CarouselNext className="static h-11 w-11 translate-y-0" />
        </div>
      </Carousel>
    </div>
  );
}

function MarqueeWall({ showRating }: { showRating: boolean }) {
  const reduce = useMotionReduced();
  const cards = WALL_SAMPLES.map((item) => (
    <WallCard
      key={item.id}
      item={item}
      showRating={showRating}
      sizes="320px"
      className="w-[300px] shrink-0 self-start sm:w-[340px]"
    />
  ));

  // Without the animation the row still has to be reachable, so let it scroll.
  if (reduce) {
    return (
      <div
        className="flex gap-4 overflow-x-auto px-4 pb-4 sm:px-6"
        tabIndex={0}
        role="group"
        aria-label="Sample testimonials"
      >
        {cards}
      </div>
    );
  }

  return (
    <>
      <ul className="sr-only">
        {WALL_SAMPLES.map((item) => (
          <li key={item.id}>
            {item.name}: {item.quote}
          </li>
        ))}
      </ul>
      <div className="-mx-4 sm:-mx-6" aria-hidden="true">
        <Marquee pauseOnHover repeat={2} className="[--duration:55s]">
          {cards}
        </Marquee>
      </div>
    </>
  );
}
