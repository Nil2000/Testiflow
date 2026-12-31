import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OPERATOR } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using TestiFlow.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p>
        TestiFlow is run by {LEGAL_OPERATOR}, an individual based in India
        (&quot;we&quot;, &quot;us&quot;). By using TestiFlow or submitting a
        testimonial, you agree to these terms and to our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Who can use it</h2>
      <p>
        You must be at least 18. You are responsible for activity under your
        account.
      </p>

      <h2>Your content</h2>
      <p>
        You keep ownership of what you submit. You allow us to store, process,
        copy and display it as needed to run the service. If you submit a
        testimonial, you also allow the space owner to publish and use it in their
        marketing, as described on the form.
      </p>

      <h2>Space owners</h2>
      <p>
        You are responsible for the testimonials you collect and publish. Have a
        lawful reason to collect them, honour requests to remove them, and do not
        edit or present them in a misleading way.
      </p>

      <h2>Not allowed</h2>
      <ul>
        <li>Fake, paid-but-undisclosed or impersonated testimonials.</li>
        <li>Unlawful, abusive, hateful or sexually explicit content.</li>
        <li>Content that infringes someone else&apos;s rights.</li>
        <li>Spam, malware, scraping or attempts to disrupt the service.</li>
      </ul>
      <p>
        We may remove content or suspend accounts that break these terms.
      </p>

      <h2>Plans</h2>
      <p>
        Some features are limited by plan. Any price and billing terms will be
        shown before you pay.
      </p>

      <h2>Ending your use</h2>
      <p>
        You may stop using TestiFlow at any time and ask us to delete your
        account. We may change or end the service, with reasonable notice where we
        can.
      </p>

      <h2>No warranty and limited liability</h2>
      <p>
        The service is provided as is, without warranties. Automated spam and
        sentiment results can be wrong. To the extent the law allows, we are not
        liable for indirect or consequential loss, and our total liability is
        limited to what you paid us in the 12 months before the claim.
      </p>

      <h2>Governing law</h2>
      <p>
        The laws of India apply, and courts in India have jurisdiction over any
        dispute.
      </p>

      <h2>Changes</h2>
      <p>
        We will post changes on this page and update the date below. Using
        TestiFlow after a change means you accept it.
      </p>
    </>
  );
}
