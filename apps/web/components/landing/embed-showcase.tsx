"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Reveal from "@/components/reveal";
import { ChoiceGroup } from "./choice-group";
import { Initial, SectionHeading, Stars } from "./parts";
import { AISHA, SAMPLE_BRAND } from "./sample-data";

// Border and shadow are both box-shadow layers, so either can change smoothly
// without moving the text inside the card.
const BORDER = {
  none: { label: "None", style: "inset 0 0 0 0 transparent" },
  thin: { label: "Thin", style: "inset 0 0 0 2px #d5dedb" },
  bold: { label: "Bold", style: "inset 0 0 0 4px #6fa39c" },
};

const BACKGROUND = {
  white: {
    label: "White",
    style: { backgroundColor: "#ffffff", color: "#14211f" },
  },
  peach: {
    label: "Peach",
    style: { backgroundColor: "#ffe6d8", color: "#14211f" },
  },
  ink: {
    label: "Dark",
    style: { backgroundColor: "#123c38", color: "#ffffff" },
  },
};

const SHADOW = {
  none: { label: "None", style: "0 0 0 0 transparent" },
  soft: {
    label: "Soft",
    style: "0 25px 50px -12px rgb(10 40 35 / 0.4)",
  },
  solid: { label: "Solid", style: "9px 9px 0 0 #ff8a4c" },
};

const FONT = {
  sans: { label: "Sans", style: { fontFamily: "var(--font-geist-sans)" } },
  serif: { label: "Serif", style: { fontFamily: "var(--font-dm-serif)" } },
  mono: { label: "Mono", style: { fontFamily: "var(--font-geist-mono)" } },
};

const SNIPPET = `<iframe
  src="https://testiflow.nilabhra.info/embed/…"
  width="100%"
  height="300"
  title="Testimonial from Aisha K.">
</iframe>`;

type Presets = Record<string, { label: string; style: CSSProperties | string }>;

function toOptions<T extends Presets>(presets: T) {
  return (Object.keys(presets) as Extract<keyof T, string>[]).map((value) => ({
    value,
    label: presets[value].label,
  }));
}

export default function EmbedShowcase() {
  const [border, setBorder] = useState<keyof typeof BORDER>("none");
  const [background, setBackground] =
    useState<keyof typeof BACKGROUND>("white");
  const [shadow, setShadow] = useState<keyof typeof SHADOW>("soft");
  const [font, setFont] = useState<keyof typeof FONT>("sans");

  return (
    <section id="embed" className="scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading title="Put one good review right beside the buy button">
            Style a testimonial, paste the snippet, and it shows up on the site
            you already have.
          </SectionHeading>
        </Reveal>

        <div className="mt-10 grid items-center gap-8 sm:mt-14 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-14 [&>*]:min-w-0">
          {/* A stand-in for the customer's own website, so it stays light in both themes. */}
          <Reveal
            delay={0.1}
            className="overflow-hidden rounded-2xl border border-border shadow-[0_24px_60px_-36px_rgb(10_40_35/0.5)]"
          >
            <div className="flex h-11 items-center gap-4 border-b border-border bg-muted px-4">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-foreground/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-foreground/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-foreground/20" />
              </span>
              <span className="truncate text-sm text-muted-foreground">
                your-website.com
              </span>
            </div>
            <div className="relative min-h-[31rem] bg-[#e6eae8] text-primary-foreground sm:min-h-[33rem]">
              <Image
                src="/landing/pottery-cups.jpg"
                alt="Handmade ceramic cups on a white shelf"
                fill
                sizes="(min-width: 1024px) 700px, 100vw"
                className="object-cover object-[30%_100%]"
              />
              <div className="relative flex min-h-[31rem] flex-col justify-between gap-10 p-5 sm:min-h-[33rem] sm:p-8">
                <div>
                  <p className="text-sm font-semibold">{SAMPLE_BRAND}</p>
                  <p className="mt-3 max-w-[18ch] text-balance font-dm_serif text-3xl leading-tight sm:text-4xl">
                    Make a mug you will actually use
                  </p>
                </div>
                <figure
                  className="w-full max-w-sm self-end rounded-[15px] p-5 transition-[background-color,box-shadow,color] duration-[250ms] ease-smooth motion-reduce:transition-none sm:p-6"
                  style={{
                    ...BACKGROUND[background].style,
                    boxShadow: `${BORDER[border].style}, ${SHADOW[shadow].style}`,
                    ...FONT[font].style,
                  }}
                >
                  <Stars count={AISHA.rating} />
                  <blockquote className="mt-3 text-pretty text-lg leading-snug">
                    {AISHA.quote}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-2.5 text-sm font-medium">
                    <Initial
                      name={AISHA.name}
                      className="bg-[#ffe6d8] text-primary-foreground"
                    />
                    {AISHA.name}
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              <ChoiceGroup
                label="Border"
                options={toOptions(BORDER)}
                value={border}
                onChange={setBorder}
              />
              <ChoiceGroup
                label="Background"
                options={toOptions(BACKGROUND)}
                value={background}
                onChange={setBackground}
              />
              <ChoiceGroup
                label="Shadow"
                options={toOptions(SHADOW)}
                value={shadow}
                onChange={setShadow}
              />
              <ChoiceGroup
                label="Typography"
                options={toOptions(FONT)}
                value={font}
                onChange={setFont}
              />
            </div>
            <pre
              className="landing-dark mt-7 overflow-x-auto rounded-xl bg-secondary p-4 font-geist_mono text-[13px] leading-relaxed text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-foreground"
              tabIndex={0}
              aria-label="Example embed code"
            >
              <code>{SNIPPET}</code>
            </pre>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
              Styles are saved with the testimonial, so you can restyle it later
              without touching your site&apos;s code.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
