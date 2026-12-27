"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { SelectedIndicator } from "./motion-parts";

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
  const group = useId();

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
                "relative min-h-10 flex-1 whitespace-nowrap rounded-md px-3.5 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring sm:flex-none",
                active
                  ? tone === "dark"
                    ? "text-primary-foreground"
                    : "text-foreground"
                  : tone === "dark"
                    ? "text-white/80 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <SelectedIndicator
                  id={group}
                  className={cn(
                    "absolute inset-0 rounded-md bg-white shadow-sm",
                    tone === "light" && "dark:bg-white/15",
                  )}
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
