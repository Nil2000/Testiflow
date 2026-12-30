import {
  getTestimonialsForWallOfLove,
  spaceExists,
} from "@/actions/spaceActions";
import { TestimonialResponse } from "@/lib/types";
import { parseWallEmbedTheme } from "@/lib/wall-of-love-embed";
import type { WallOfLoveSettings } from "@/lib/wall-of-love-settings";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WallEmbed from "./_components/_client";

type Props = {
  params: Promise<{ spaceName: string }>;
  searchParams: Promise<{ theme?: string | string[] }>;
};

/** Space names are free text, and Next passes route params still URL-encoded. */
async function getSpaceName(params: Props["params"]) {
  const { spaceName } = await params;
  try {
    return decodeURIComponent(spaceName);
  } catch {
    return spaceName;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const space = await spaceExists(await getSpaceName(params));
  if (!space) return {};

  return {
    title: `${space.name} Wall of Love`,
    // The public wall is the page to index, not its embed.
    robots: { index: false },
  };
}

export default async function page({ params, searchParams }: Props) {
  const spaceName = await getSpaceName(params);
  const { theme } = await searchParams;

  const response = await getTestimonialsForWallOfLove(spaceName);

  if ("error" in response) notFound();

  return (
    <WallEmbed
      testimonials={response.data as TestimonialResponse[]}
      settings={response.wallOfLoveSettings as WallOfLoveSettings}
      theme={parseWallEmbedTheme(theme)}
    />
  );
}
