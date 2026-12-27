import Link from "next/link";
import { Button } from "@/components/ui/button";
import HeroDemo from "./hero-demo";
import { startAction } from "./links";

export default function Hero({ loggedIn }: { loggedIn: boolean }) {
  const start = startAction(loggedIn);

  return (
    <section className="px-2 sm:px-4">
      <div className="mx-auto grid max-w-[82rem] items-end gap-x-10 gap-y-6 px-2 pb-9 pt-10 sm:pb-12 sm:pt-16 lg:grid-cols-[1.75fr_1fr] xl:grid-cols-[2fr_1fr]">
        <h1 className="motion-safe:animate-landing-in motion-reduce:animate-landing-fade max-w-[17ch] text-balance lg:max-w-[21ch] font-landing text-[2.65rem] font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl xl:text-[4.25rem]">
          Turn customer feedback into your strongest marketing asset.
        </h1>
        <div className="lg:pb-2">
          <p className="motion-safe:animate-landing-in motion-reduce:animate-landing-fade max-w-lg [--enter-delay:100ms] text-pretty text-lg leading-relaxed text-muted-foreground">
            Collect authentic text and video testimonials, manage feedback
            effortlessly, and showcase customer love everywhere your audience
            finds you.
          </p>
          <div className="motion-safe:animate-landing-in motion-reduce:animate-landing-fade mt-6 flex flex-col [--enter-delay:200ms] gap-2.5 sm:flex-row">
            <Button asChild className="h-12 px-6 text-base">
              <Link href={start.href}>{start.label}</Link>
            </Button>
            <Button asChild variant="outline" className="h-12 px-6 text-base">
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>
        </div>
      </div>
      <div className="motion-safe:animate-landing-in motion-reduce:animate-landing-fade [--enter-delay:300ms]">
        <HeroDemo />
      </div>
    </section>
  );
}
