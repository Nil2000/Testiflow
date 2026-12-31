import Reveal from "@/components/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PLAN_LIMITS, PlanType, TRIAL_DURATION_DAYS } from "@/lib/subscription";
import { SectionHeading } from "./parts";

const free = PLAN_LIMITS[PlanType.FREE];

const QUESTIONS = [
  {
    question: "What is a TestiFlow space?",
    answer:
      "A space is where testimonials for one product, project, or client live. It has its own collection link, questions, theme, inbox, and Wall of Love.",
  },
  {
    question: "Can I collect video and text testimonials?",
    answer:
      "Yes. Each space can accept text, video, or both. Customers can record in the browser or upload a video file.",
  },
  {
    question: "How does AI spam detection work?",
    answer:
      "On Professional and Enterprise, you switch it on for a space. New submissions are then checked by an AI model, and anything that looks like spam gets a label in your inbox and stays off your Wall of Love. Video is transcribed first so the spoken words can be checked.",
  },
  {
    question: "Can I embed testimonials on my website?",
    answer:
      "Yes. You can embed your whole Wall of Love or a single testimonial by pasting a snippet into a site that accepts HTML. Single testimonials also let you change the border, background, shadow, and text styles.",
  },
  {
    question: "Can I customize my Wall of Love?",
    answer:
      "Yes. Choose a grid, carousel, or marquee, set how many columns or rows it uses, show or hide star ratings, and write your own headline and subtitle.",
  },
  {
    question: "Is there a free plan?",
    answer: `Yes. Starter is free and does not need a card. It includes ${free.spaces} space with up to ${free.videoFeedbacksPerSpace} video and ${free.textTestimonialsPerSpace} text testimonials. You can also try Professional features free for ${TRIAL_DURATION_DAYS} days.`,
  },
];

export default function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <Reveal>
          <SectionHeading title="Questions people ask first" />
        </Reveal>
        <Reveal delay={0.1}>
          <Accordion
            type="single"
            collapsible
            defaultValue={QUESTIONS[0].question}
          >
            {QUESTIONS.map(({ question, answer }) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger className="gap-6 rounded-md py-5 font-landing text-lg outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring sm:text-xl">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
