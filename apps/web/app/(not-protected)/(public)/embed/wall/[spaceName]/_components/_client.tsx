"use client";

import React from "react";
import TestimonialsList from "@/app/(not-protected)/(public)/[spaceName]/wall-of-love/_components/testimonials-list";
import { TestimonialResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  WALL_EMBED_HEIGHT_MESSAGE,
  WALL_EMBED_PING_MESSAGE,
  type WallEmbedTheme,
} from "@/lib/wall-of-love-embed";
import type { WallOfLoveSettings } from "@/lib/wall-of-love-settings";

type Props = {
  testimonials: TestimonialResponse[];
  settings: WallOfLoveSettings;
  theme: WallEmbedTheme;
};

export default function WallEmbed({ testimonials, settings, theme }: Props) {
  const contentRef = React.useRef<HTMLDivElement>(null);

  // Tell the host page how tall the wall is; public/embed-wall.js listens there.
  React.useEffect(() => {
    const content = contentRef.current;
    if (!content || window.parent === window) return;

    const sendHeight = () => {
      window.parent.postMessage(
        {
          type: WALL_EMBED_HEIGHT_MESSAGE,
          height: Math.ceil(content.getBoundingClientRect().height),
        },
        "*",
      );
    };
    const handleMessage = (event: MessageEvent) => {
      if (
        event.source === window.parent &&
        event.data?.type === WALL_EMBED_PING_MESSAGE
      ) {
        sendHeight();
      }
    };

    const observer = new ResizeObserver(sendHeight);
    observer.observe(content);
    window.addEventListener("message", handleMessage);
    return () => {
      observer.disconnect();
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <div
      className={cn(
        "min-h-screen bg-background text-foreground",
        theme === "light" && "light [color-scheme:light]",
        theme === "dark" && "dark [color-scheme:dark]",
      )}
    >
      {/* Measured on its own: the wrapper always fills the iframe, so it could never shrink. */}
      <div ref={contentRef} className="flow-root p-4">
        {testimonials.length > 0 ? (
          // The carousel's arrows sit outside its box and would be cut off by the iframe.
          <div className={cn(settings.style === "carousel" && "px-10")}>
            <TestimonialsList
              testimonials={testimonials}
              style={settings.style}
              styleOptions={settings.styleOptions}
            />
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No testimonials yet
          </p>
        )}
        {!settings.hideBranding && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            <a
              href="/"
              target="_blank"
              rel="noopener"
              className="transition-colors hover:text-foreground"
            >
              Powered by <span className="text-foreground">TestiFlow</span>
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
