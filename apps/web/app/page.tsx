import LandingPage from "@/components/landing/landing-page";
import { auth } from "@/lib/auth";
import { FALLBACK_IMAGE, SITE_NAME } from "@/lib/opengraph";
import type { Metadata } from "next";

const title = "TestiFlow: Collect and showcase text and video testimonials";
const description =
  "Turn customer feedback into your strongest marketing asset. Collect text and video testimonials with one link, manage them in one inbox, and publish a Wall of Love.";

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

export default async function Home() {
  const session = await auth();
  return <LandingPage session={session} />;
}
