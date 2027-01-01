"use client";

import ErrorContent from "@/components/error-content";

export default function ErrorPage({ error }: { error: Error }) {
  return <ErrorContent error={error} />;
}
