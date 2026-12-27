import LandingPage from "@/components/landing/landing-page";
import { FALLBACK_IMAGE, SITE_NAME } from "@/lib/opengraph";
import type { Metadata } from "next";

const title = "TestiFlow: Collect and showcase text and video testimonials";
const description =
  "Collect text and video testimonials with one link, manage them in one inbox, and publish a Wall of Love that puts customer feedback to work.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title,
    description,
    url: "/",
    images: [FALLBACK_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [FALLBACK_IMAGE.url],
  },
};

// Prerendered for signed-out visitors. Requests with a session cookie are
// rewritten to /signed-in-home (see next.config.ts).
export default function Home() {
  return <LandingPage session={null} />;
}
