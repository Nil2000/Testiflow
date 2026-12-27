/**
 * Sample content for the homepage mockups. Every quote is about one made-up
 * pottery studio, so nothing here reads as an endorsement of TestiFlow.
 */
export const SAMPLE_BRAND = "Hillside Pottery";
export const SAMPLE_LINK = "testiflow.nilabhra.info/hillside-pottery";

export type Sentiment = "positive" | "negative" | "neutral";

export type SampleTestimonial = {
  id: string;
  name: string;
  quote: string;
  rating: number;
  sentiment: Sentiment;
  spam?: boolean;
  video?: { src: string; alt: string; length: string };
};

export const PRIYA: SampleTestimonial = {
  id: "priya",
  name: "Priya N.",
  quote:
    "I was sure I had no patience for this. I left with two bowls and a booking for next month.",
  rating: 5,
  sentiment: "positive",
};

export const MARCUS: SampleTestimonial = {
  id: "marcus",
  name: "Marcus T.",
  quote: "Centering the clay took me three tries, and nobody rushed me.",
  rating: 5,
  sentiment: "positive",
  video: {
    src: "/landing/pottery-hands.jpg",
    alt: "Hands shaping a clay pot on a spinning wheel",
    length: "0:42",
  },
};

export const ELENA: SampleTestimonial = {
  id: "elena",
  name: "Elena R.",
  quote: "Booked it for my sister's birthday. She still talks about it.",
  rating: 5,
  sentiment: "positive",
};

export const JONAH: SampleTestimonial = {
  id: "jonah",
  name: "Jonah W.",
  quote: "My mug cracked in the kiln and I waited two weeks for a reply.",
  rating: 2,
  sentiment: "negative",
};

export const SPAM: SampleTestimonial = {
  id: "spam",
  name: "Growth Deals",
  quote: "Get 10,000 followers today!!! Click my profile.",
  rating: 5,
  sentiment: "neutral",
  spam: true,
};

export const AISHA: SampleTestimonial = {
  id: "aisha",
  name: "Aisha K.",
  quote: "My mug is slightly crooked and I use it every single morning.",
  rating: 5,
  sentiment: "positive",
};

const TOM: SampleTestimonial = {
  id: "tom",
  name: "Tom B.",
  quote: "Small groups, clean tools, and tea at half time.",
  rating: 4,
  sentiment: "positive",
};

const SOFIA: SampleTestimonial = {
  id: "sofia",
  name: "Sofia L.",
  quote: "A quick look at my table by the end of the glazing class.",
  rating: 5,
  sentiment: "positive",
  video: {
    src: "/landing/pottery-tools.jpg",
    alt: "Pottery tools and a sponge beside a spinning wheel",
    length: "0:27",
  },
};

const DANIEL: SampleTestimonial = {
  id: "daniel",
  name: "Daniel O.",
  quote:
    "The glazing session was my favorite part. Go for the blue. It comes out of the kiln looking like a completely different color.",
  rating: 5,
  sentiment: "positive",
};

export const WALL_SAMPLES = [
  PRIYA,
  MARCUS,
  AISHA,
  ELENA,
  DANIEL,
  SOFIA,
  TOM,
];
