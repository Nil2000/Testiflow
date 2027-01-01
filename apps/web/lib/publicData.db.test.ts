import { afterAll, beforeAll, expect, test, vi } from "vitest";
import type { Prisma } from "@repo/db/client";
import {
  getFeedbackById,
  getFeedbackByIdAndSpaceNameWithSpaceLogo,
} from "@/actions/feedbackActions";
import {
  getTestimonialsForWallOfLove,
  spaceExists,
} from "@/actions/spaceActions";
import { createSpaceFor, createUser, deleteFixtures } from "@/test/fixtures";

vi.mock("@/lib/auth", () => import("@/test/fake-auth"));

type TestSpace = Awaited<ReturnType<typeof createSpaceFor>>;

const OWNER_EMAIL_MARK = "@example.test";
const VISITOR_EMAIL = "private-visitor@mail.test";
const METADATA = "private-metadata";

const feedback = (
  name: string,
  data: Partial<Prisma.FeedbackUncheckedCreateWithoutSpaceInput> = {},
): Prisma.FeedbackUncheckedCreateWithoutSpaceInput => ({
  name,
  answer: "A testimonial",
  email: VISITOR_EMAIL,
  metadata: METADATA,
  sentiment: "NEGATIVE",
  rating: 5,
  permission: true,
  feedbackType: "TEXT",
  addToWallOfLove: true,
  ...data,
});

let published: TestSpace;
let hiddenSpaces: TestSpace[];

beforeAll(async () => {
  const { id: userId } = await createUser();
  published = await createSpaceFor(userId, {
    theme: { theme: "sunrise", wallOfLove: { style: "carousel" } },
    feedbacks: {
      create: [
        feedback("visible"),
        feedback("not added", { addToWallOfLove: false }),
        feedback("archived", { isArchived: true }),
        feedback("spam", { isSpam: true }),
      ],
    },
  });
  hiddenSpaces = [
    await createSpaceFor(userId, { isPublished: false }),
    await createSpaceFor(userId, { deletedAt: new Date() }),
  ];
});
afterAll(deleteFixtures);

/** Every way a visitor can load testimonials: the names each one shows. */
const readers: Record<string, (space: TestSpace) => Promise<string[]>> = {
  "Wall of Love": async (space) => {
    const wall = await getTestimonialsForWallOfLove(space.name);
    return wall.data?.map((item) => item.name) ?? [];
  },
  "single embed": async (space) => {
    const items = await Promise.all(
      space.feedbacks.map((item) => getFeedbackById(item.id)),
    );
    return items.flatMap((item) => (item ? [item.name] : []));
  },
  "testimonial page": async (space) => {
    const items = await Promise.all(
      space.feedbacks.map((item) =>
        getFeedbackByIdAndSpaceNameWithSpaceLogo(space.name, item.id),
      ),
    );
    return items.flatMap((item) => (item ? [item.name] : []));
  },
};

test.each(Object.entries(readers))(
  "%s shows only approved testimonials of published spaces",
  async (_name, read) => {
    expect(await read(published)).toEqual(["visible"]);
    for (const space of hiddenSpaces) {
      expect(await read(space)).toEqual([]);
    }
  },
);

test("a testimonial cannot be opened through another space", async () => {
  const other = await createSpaceFor(published.createdById);
  expect(
    await getFeedbackByIdAndSpaceNameWithSpaceLogo(
      other.name,
      published.feedbacks.find((item) => item.name === "visible")!.id,
    ),
  ).toBeNull();
});

test("the collection page opens only for published spaces", async () => {
  expect(await spaceExists(published.name)).toMatchObject({
    id: published.id,
    // The Wall of Love settings are not needed there.
    theme: { theme: "sunrise" },
  });
  for (const space of hiddenSpaces) {
    expect(await spaceExists(space.name)).toBeNull();
  }
});

test("public responses hold no private data", async () => {
  const visible = published.feedbacks.find((item) => item.name === "visible")!;
  const responses = {
    wall: await getTestimonialsForWallOfLove(published.name),
    embed: await getFeedbackById(visible.id),
    page: await getFeedbackByIdAndSpaceNameWithSpaceLogo(
      published.name,
      visible.id,
    ),
    space: await spaceExists(published.name),
  };

  for (const response of Object.values(responses)) {
    expect(response).toBeTruthy();
    const json = JSON.stringify(response);
    for (const secret of [
      VISITOR_EMAIL,
      METADATA,
      "NEGATIVE",
      OWNER_EMAIL_MARK,
      published.createdById,
    ]) {
      expect(json).not.toContain(secret);
    }
  }
  expect(responses.space?.theme).not.toHaveProperty("wallOfLove");
});
