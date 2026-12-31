import type { Metadata } from "next";
import { LEGAL_CONTACT_EMAIL, LEGAL_OPERATOR } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What TestiFlow collects, why, and how to have it deleted.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>
        TestiFlow is run by {LEGAL_OPERATOR}, an individual based in India
        (&quot;we&quot;, &quot;us&quot;). This policy covers account holders,
        people who submit testimonials, and visitors.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          Account holders: your name, email address, profile picture and sign-in
          tokens from Google, plus the spaces and settings you create.
        </li>
        <li>
          People who submit a testimonial: your name, email address, profile
          picture if you add one, rating, and the text or video you send.
        </li>
        <li>
          Visitors: usage data such as pages viewed, clicks, time on page,
          browser, device and IP address.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To sign you in and run the service.</li>
        <li>To deliver testimonials to the space owner and display them.</li>
        <li>To show space owners statistics about their pages.</li>
        <li>To detect spam, prevent abuse and fix problems.</li>
      </ul>
      <p>We do not sell personal data.</p>

      <h2>Who can see testimonials</h2>
      <p>
        The owner of the space receives everything you submit, including your
        email address. If the owner publishes your testimonial on a Wall of
        Love, a share page or an embed, your name, picture, rating and testimonial
        become public. Your email address is not shown publicly. The space owner
        decides how to use testimonials and is responsible for copies they make.
      </p>

      <h2>Services we rely on</h2>
      <ul>
        <li>Google, for sign-in and web fonts.</li>
        <li>PostHog, for analytics.</li>
        <li>
          OpenRouter and the AI model providers it routes to, for spam and
          sentiment analysis and video transcription, when a space owner turns
          analysis on.
        </li>
        <li>Hosting and storage providers that run our servers.</li>
      </ul>
      <p>These services may process data outside India.</p>

      <h2>Cookies and browser storage</h2>
      <p>
        We use cookies to keep you signed in. Analytics uses cookies or browser
        storage to recognise repeat visits. You can block or clear them in your
        browser, though sign-in needs cookies.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep account data and testimonials while the account is active.
        Deleted spaces, testimonials and accounts, including their files, are
        removed within 1 year. If you ask us to delete your data, we do so within
        30 days, unless the law requires us to keep it.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your data, or withdraw your
        consent, including permission to display a testimonial. Email{" "}
        <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>. The
        same address handles complaints. If we do not resolve yours, you may take
        it to the Data Protection Board of India where Indian law allows.
      </p>

      <h2>Children</h2>
      <p>
        TestiFlow is for people aged 18 and over. If you believe a child has sent
        us data, email us and we will delete it.
      </p>

      <h2>Changes</h2>
      <p>We will post changes on this page and update the date below.</p>
    </>
  );
}
