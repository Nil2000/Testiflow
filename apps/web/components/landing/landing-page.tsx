import type { Session } from "next-auth";
import EmbedShowcase from "./embed-showcase";
import Faq from "./faq";
import Features from "./features";
import { landingFont } from "./font";
import Hero from "./hero";
import HowItWorks from "./how-it-works";
import { FinalCta, LandingFooter } from "./landing-footer";
import LandingNav from "./landing-nav";
import Pricing from "./pricing";
import StructuredData from "./structured-data";
import WallShowcase from "./wall-showcase";

export default function LandingPage({ session }: { session: Session | null }) {
  const loggedIn = !!session?.user;

  return (
    <div
      className={`${landingFont.variable} landing-theme min-h-screen bg-background font-geist text-foreground`}
    >
      <StructuredData />
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-secondary px-4 py-3 text-secondary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <LandingNav session={session} />
      <main id="main">
        <Hero loggedIn={loggedIn} />
        <HowItWorks />
        <Features />
        <WallShowcase />
        <EmbedShowcase />
        <Pricing loggedIn={loggedIn} />
        <Faq />
        <FinalCta loggedIn={loggedIn} />
      </main>
      <LandingFooter loggedIn={loggedIn} />
    </div>
  );
}
