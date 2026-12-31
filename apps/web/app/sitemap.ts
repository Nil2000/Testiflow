import type { MetadataRoute } from "next";
import { getMetadataBase } from "@/lib/opengraph";

export default function sitemap(): MetadataRoute.Sitemap {
  const { origin } = getMetadataBase();
  return ["", "/privacy", "/terms"].map((path) => ({ url: `${origin}${path}` }));
}
