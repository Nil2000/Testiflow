"use client";

import ErrorContent from "@/components/error-content";
import "./globals.css";

/** Shown when the root layout itself fails, so it brings its own document. */
export default function GlobalError({ error }: { error: Error }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <ErrorContent error={error} />
      </body>
    </html>
  );
}
