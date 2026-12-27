import { Circle, Upload } from "lucide-react";
import Reveal from "@/components/reveal";
import AnalyticsPreview from "./analytics-preview";
import FormThemePreview from "./form-theme-preview";
import { ReviewTag, SectionHeading, Stars, VideoStill } from "./parts";
import { JONAH, MARCUS, PRIYA, SPAM } from "./sample-data";

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-t border-border px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading title="Made for customers with two spare minutes">
            Less typing for them, less sorting for you.
          </SectionHeading>
        </Reveal>

        <CaptureFeature />
        <InsightsFeature />

        <div className="mt-20 grid gap-14 sm:mt-28 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <Reveal>
            <FormThemePreview />
          </Reveal>
          <Reveal delay={0.1}>
            <AnalyticsPreview />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function FeatureText({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <h3 className="text-balance font-landing text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">
        {title}
      </h3>
      <p className="mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">
        {children}
      </p>
    </>
  );
}

function CaptureFeature() {
  return (
    <div className="mt-12 grid items-center gap-8 sm:mt-16 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
      <Reveal className="relative pb-28 sm:pb-16">
        <VideoStill
          video={MARCUS.video!}
          sizes="(min-width: 1024px) 700px, 100vw"
          className="aspect-[4/3] rounded-3xl sm:aspect-[16/11]"
        >
          <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-sm font-medium tabular-nums text-white">
            <Circle
              className="h-2.5 w-2.5 fill-red-500 text-red-500 motion-safe:animate-pulse"
              aria-hidden="true"
            />
            Recording 0:42
          </span>
          <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-primary-foreground">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload a file
          </span>
        </VideoStill>
        <div className="absolute bottom-0 left-4 right-4 rounded-2xl border border-border bg-card p-5 shadow-[0_18px_40px_-20px_rgb(10_40_35/0.45)] sm:left-auto sm:right-8 sm:w-80">
          <Stars count={5} className="[&_svg]:h-5 [&_svg]:w-5" />
          <p className="mt-3 text-sm leading-relaxed">{PRIYA.quote}</p>
          <p className="mt-3 text-sm font-medium">{PRIYA.name}</p>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <FeatureText title="Say it on camera, or type it out">
          Customers record in the browser, upload a clip, or write a few lines.
          They choose what feels easy, or you limit a space to one format.
        </FeatureText>
      </Reveal>
    </div>
  );
}

function InsightsFeature() {
  const results = [
    { item: PRIYA, kind: "positive" },
    { item: JONAH, kind: "negative" },
    { item: SPAM, kind: "spam" },
  ] as const;

  return (
    <Reveal className="mt-20 rounded-3xl bg-muted p-5 sm:mt-28 sm:p-10 lg:p-14">
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col justify-between gap-8">
          <div>
            <FeatureText title="AI reads the pile before you do">
              Spam is flagged and every review is tagged positive, negative, or
              neutral. Video is transcribed first, so spoken words count too.
            </FeatureText>
            <p className="mt-4 text-sm font-medium">
              Included with Professional and Enterprise.
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-card p-4">
            <VideoStill
              video={MARCUS.video!}
              sizes="112px"
              className="aspect-square w-24 shrink-0 rounded-lg"
            >
              <span className="sr-only">Video testimonial</span>
            </VideoStill>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Transcript</p>
              <p className="mt-1 text-pretty text-sm leading-relaxed">
                {MARCUS.quote}
              </p>
            </div>
          </div>
        </div>
        <ul className="flex flex-col divide-y divide-border self-center">
          {results.map(({ item, kind }, index) => (
            <li key={item.id} className="py-6 first:pt-0 last:pb-0">
              <Reveal
                delay={0.1 * (index + 1)}
                className="grid gap-3 sm:grid-cols-[1fr_auto] sm:gap-8"
              >
                <p
                  className={
                    kind === "spam"
                      ? "text-pretty font-landing text-xl font-medium leading-snug tracking-[-0.01em] text-muted-foreground line-through decoration-1 sm:text-2xl"
                      : "text-pretty font-landing text-xl font-medium leading-snug tracking-[-0.01em] sm:text-2xl"
                  }
                >
                  {item.quote}
                </p>
                <span className="sm:pt-1.5">
                  <ReviewTag kind={kind} />
                </span>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}
