import Link from "next/link";
import { Check } from "lucide-react";
import Reveal from "@/components/reveal";
import { Button } from "@/components/ui/button";
import {
  PLAN_DISPLAY_NAMES,
  PLAN_PRICES,
  PlanType,
  TRIAL_DURATION_DAYS,
  getPlanFeatureList,
} from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { SIGN_IN_HREF, startAction } from "./links";
import { SectionHeading } from "./parts";

const PLANS = [PlanType.FREE, PlanType.PRO, PlanType.ENTERPRISE] as const;

const SUMMARY: Record<PlanType, string> = {
  [PlanType.FREE]: "Try it with one product or project.",
  [PlanType.PRO]: "Let AI do the first read across several spaces.",
  [PlanType.ENTERPRISE]: "Every tool, with as many spaces as you need.",
};

function planAction(plan: PlanType, loggedIn: boolean) {
  if (plan === PlanType.FREE) return startAction(loggedIn);
  return {
    href: loggedIn ? "/buy-premium" : SIGN_IN_HREF,
    label: `Start ${TRIAL_DURATION_DAYS}-day trial`,
  };
}

export default function Pricing({ loggedIn }: { loggedIn: boolean }) {
  return (
    <section
      id="pricing"
      className="scroll-mt-16 bg-muted px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading title="Start free. Upgrade when you need more room.">
            Paid plans include a {TRIAL_DURATION_DAYS}-day trial. The free plan
            does not need a card.
          </SectionHeading>
        </Reveal>

        <div className="mt-10 grid items-stretch gap-4 sm:mt-14 lg:grid-cols-3 lg:gap-0 lg:py-5">
          {PLANS.map((plan, index) => {
            const featured = plan === PlanType.PRO;
            const action = planAction(plan, loggedIn);

            return (
              <Reveal
                key={plan}
                delay={index * 0.1}
                className={cn("grid", featured && "relative lg:-my-5")}
              >
                <article
                  className={cn(
                    "flex flex-col rounded-2xl p-6 sm:p-8",
                    featured
                      ? "landing-dark bg-secondary text-secondary-foreground lg:rounded-3xl lg:py-[3.25rem]"
                      : "bg-card",
                    plan === PlanType.FREE && "lg:rounded-r-none",
                    plan === PlanType.ENTERPRISE && "lg:rounded-l-none",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-landing text-xl font-bold">
                      {PLAN_DISPLAY_NAMES[plan]}
                    </h3>
                    {featured && (
                      <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-landing text-5xl font-bold tracking-[-0.035em]">
                      {PLAN_PRICES[plan]}
                    </span>
                    {plan !== PlanType.FREE && (
                      <span
                        className={
                          featured ? "text-white/75" : "text-muted-foreground"
                        }
                      >
                        /month
                      </span>
                    )}
                  </p>
                  <p
                    className={cn(
                      "mt-3 text-pretty leading-relaxed lg:min-h-[3.25rem]",
                      featured ? "text-white/75" : "text-muted-foreground",
                    )}
                  >
                    {SUMMARY[plan]}
                  </p>
                  <Button
                    asChild
                    variant={featured ? "default" : "outline"}
                    className="mt-6 h-12 text-base"
                  >
                    <Link
                      href={action.href}
                      aria-label={`${action.label}, ${PLAN_DISPLAY_NAMES[plan]} plan`}
                    >
                      {action.label}
                    </Link>
                  </Button>
                  <ul className="mt-7 space-y-3 text-[15px]">
                    {getPlanFeatureList(plan).map((feature) => (
                      <li key={feature} className="flex gap-3">
                        <Check
                          className={cn(
                            "mt-1 h-4 w-4 shrink-0",
                            featured
                              ? "text-primary"
                              : "text-secondary dark:text-primary",
                          )}
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-8 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
          The trial unlocks {PLAN_DISPLAY_NAMES[PlanType.PRO]} features and
          starts from the plans page once you are signed in. After{" "}
          {TRIAL_DURATION_DAYS} days you return to{" "}
          {PLAN_DISPLAY_NAMES[PlanType.FREE]} unless you upgrade.
        </p>
      </div>
    </section>
  );
}
