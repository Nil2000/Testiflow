import Image from "next/image";
import { Play, Star } from "lucide-react";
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

export function Stars({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  return (
    <span
      className={cn("flex gap-0.5", className)}
      role="img"
      aria-label={`${count} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn(
            "h-3.5 w-3.5",
            i < count
              ? "fill-primary text-primary"
              : "fill-current text-current opacity-15",
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function Initial({ name, className }: { name: string; className?: string }) {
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
  positive: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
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
      {showRating && <Stars count={item.rating} />}
      {item.video ? (
        <VideoStill
          video={item.video}
          sizes={sizes}
          className={cn("rounded-lg", compact ? "aspect-[16/10]" : "aspect-[4/3]")}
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

/** Row of mutually exclusive choices, used by the interactive previews. */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  tone = "light",
  hideLabel = false,
  className,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  tone?: "light" | "dark";
  hideLabel?: boolean;
  className?: string;
}) {
  return (
    <div className={className} role="group" aria-label={label}>
      {!hideLabel && <p className="mb-2 text-sm font-medium">{label}</p>}
      <div
        className={cn(
          "inline-flex w-full rounded-lg p-1 sm:w-auto",
          tone === "dark" ? "bg-white/10" : "bg-muted",
        )}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "min-h-10 flex-1 whitespace-nowrap rounded-md px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:flex-none",
                active
                  ? tone === "dark"
                    ? "bg-white text-primary-foreground shadow-sm"
                    : "bg-white text-foreground shadow-sm dark:bg-white/15"
                  : tone === "dark"
                    ? "text-white/80 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
