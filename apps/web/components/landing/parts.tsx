import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SampleTestimonial } from "./sample-data";

export function SectionHeading({
  title,
  children,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="text-balance font-landing text-[2rem] font-bold leading-[1.08] tracking-[-0.025em] sm:text-5xl">
        {title}
      </h2>
      {children && (
        <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          {children}
        </p>
      )}
    </div>
  );
}

// One path per fill keeps the HTML small: the page shows dozens of star rows.
const STAR =
  "l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z";
const STAR_STEP = 27.4; // 24 units wide plus a 2px gap at the default height.

function starPath(from: number, to: number) {
  return Array.from({ length: to - from }, (_, i) => {
    const x = ((from + i) * STAR_STEP + 12).toFixed(1);
    return `M${x} 2${STAR}`;
  }).join("");
}

export function Stars({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  return (
    <span
      className={cn("flex", className)}
      role="img"
      aria-label={`${count} out of 5 stars`}
    >
      <svg
        viewBox="0 0 133.6 24"
        className="h-3.5 w-auto"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path className="fill-primary text-primary" d={starPath(0, count)} />
        {count < 5 && (
          <path className="fill-current opacity-15" d={starPath(count, 5)} />
        )}
      </svg>
    </span>
  );
}

export function Initial({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {name.charAt(0)}
    </span>
  );
}

const TAG_STYLES = {
  positive:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  negative: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  neutral: "bg-muted text-foreground",
  spam: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
} as const;

export function ReviewTag({ kind }: { kind: keyof typeof TAG_STYLES }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        TAG_STYLES[kind],
      )}
    >
      {kind}
    </span>
  );
}

/** A still from a video testimonial. Decorative: there is no real clip behind it. */
export function VideoStill({
  video,
  sizes,
  className,
  children,
}: {
  video: NonNullable<SampleTestimonial["video"]>;
  sizes: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      <Image
        src={video.src}
        alt={video.alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
      {children ?? (
        <>
          <span
            className="absolute bottom-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-primary-foreground"
            aria-hidden="true"
          >
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </span>
          <span className="absolute bottom-3 right-3 rounded bg-black/70 px-1.5 py-0.5 text-xs tabular-nums text-white">
            {video.length}
          </span>
        </>
      )}
    </div>
  );
}

/** Mirrors the card on a published Wall of Love: stars, then text or video, then the name. */
export function WallCard({
  item,
  showRating = true,
  sizes = "(min-width: 768px) 380px, 100vw",
  compact = false,
  className,
}: {
  item: SampleTestimonial;
  showRating?: boolean;
  sizes?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "flex w-full flex-col rounded-xl border border-border bg-card text-card-foreground",
        compact ? "gap-2.5 p-3" : "gap-4 p-5",
        className,
      )}
    >
      {/* Collapses with its share of the flex gap, so the card closes up smoothly. */}
      <div
        aria-hidden={!showRating}
        className={cn(
          "grid transition-[grid-template-rows,margin,opacity] duration-[250ms] ease-smooth motion-reduce:transition-opacity",
          showRating
            ? "grid-rows-[1fr]"
            : cn("grid-rows-[0fr] opacity-0", compact ? "-mb-2.5" : "-mb-4"),
        )}
      >
        <Stars count={item.rating} className="min-h-0 overflow-hidden" />
      </div>
      {item.video ? (
        <VideoStill
          video={item.video}
          sizes={sizes}
          className={cn(
            "rounded-lg",
            compact ? "aspect-[16/10]" : "aspect-[4/3]",
          )}
        />
      ) : (
        <blockquote
          className={cn(
            "text-pretty leading-relaxed",
            compact ? "text-[13px]" : "text-base",
          )}
        >
          {item.quote}
        </blockquote>
      )}
      <figcaption className="flex items-center gap-2.5 text-sm font-medium">
        <Initial name={item.name} className={compact ? "h-6 w-6" : undefined} />
        {item.name}
      </figcaption>
    </figure>
  );
}
