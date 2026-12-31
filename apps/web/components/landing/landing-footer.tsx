import Link from "next/link";
import Reveal from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { SECTION_LINKS, SIGN_IN_HREF, startAction } from "./links";
import { SAMPLE_BRAND } from "./sample-data";

export function FinalCta({ loggedIn }: { loggedIn: boolean }) {
  const start = startAction(loggedIn);

  return (
    <section className="bg-primary px-4 py-20 text-primary-foreground sm:px-6 sm:py-28">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-9 lg:flex-row lg:items-end lg:justify-between">
        <Reveal>
          <h2 className="max-w-[19ch] text-balance font-landing text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
            Your happiest customers have something to say. Give them a place to
            say it.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <Button
            asChild
            className="h-14 shrink-0 bg-secondary px-7 text-lg text-secondary-foreground hover:bg-secondary/90"
          >
            <Link href={start.href}>{start.label}</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

export function LandingFooter({ loggedIn }: { loggedIn: boolean }) {
  const account = loggedIn
    ? [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Create a space", href: "/dashboard/spaces/create" },
        { label: "Plans", href: "/buy-premium" },
      ]
    : [
        { label: "Log in", href: SIGN_IN_HREF },
        { label: "Start collecting free", href: SIGN_IN_HREF },
      ];
  const linkClass =
    "inline-flex min-h-9 items-center rounded-md text-white/75 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <footer className="landing-dark bg-secondary px-4 py-14 text-secondary-foreground sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="font-landing text-2xl font-bold tracking-[-0.02em]">
            TestiFlow
          </p>
          <p className="mt-2 max-w-xs text-pretty leading-relaxed text-white/75">
            Collect, manage, and showcase customer testimonials.
          </p>
        </div>
        <nav aria-label="Product">
          <p className="font-semibold">Product</p>
          <ul className="mt-2">
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <p className="font-semibold">Account</p>
          <ul className="mt-2">
            {account.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mx-auto mt-12 max-w-6xl text-pretty text-sm leading-relaxed text-white/70">
        {SAMPLE_BRAND} and the reviews on this page are made-up examples. Photos
        from Unsplash.
      </p>
      <nav aria-label="Legal" className="mx-auto mt-4 flex max-w-6xl gap-6 text-sm">
        <Link href="/privacy" className={linkClass}>
          Privacy Policy
        </Link>
        <Link href="/terms" className={linkClass}>
          Terms of Service
        </Link>
      </nav>
    </footer>
  );
}
