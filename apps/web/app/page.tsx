import LandingPage from "@/components/landing/landing-page";
import { auth } from "@/lib/auth";
import {
  FALLBACK_IMAGE,
  getMetadataBase,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/opengraph";
import {
  PLAN_DISPLAY_NAMES,
  PLAN_PRICES,
  PlanType,
} from "@/lib/subscription";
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

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: getMetadataBase().origin,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: Object.values(PlanType).map((plan) => ({
    "@type": "Offer",
    name: PLAN_DISPLAY_NAMES[plan],
    price: plan === PlanType.FREE ? "0" : PLAN_PRICES[plan].replace("$", ""),
    priceCurrency: "USD",
  })),
};

export default async function Home() {
  const session = await auth();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingPage session={session} />
    </>
  );
}
