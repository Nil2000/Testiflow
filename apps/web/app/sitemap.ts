import type { MetadataRoute } from "next";
import { getMetadataBase } from "@/lib/opengraph";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: getMetadataBase().origin }];
}
