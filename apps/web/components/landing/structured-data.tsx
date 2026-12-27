import {
  getMetadataBase,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/opengraph";
import {
  PLAN_DISPLAY_NAMES,
  PLAN_PRICES,
  PlanType,
} from "@/lib/subscription";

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

/**
 * Describes the product and its plans to search engines. Keep it nested inside
 * the page: PostHog inserts its own script before the first direct `<script>`
 * child of `<body>`, which breaks hydration if this is that child.
 */
export default function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
