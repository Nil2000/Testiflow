import { randomUUID } from "node:crypto";
import { db } from "@repo/db";
import type { Prisma } from "@repo/db/client";

const userIds: string[] = [];

/** A paid Professional user unless told otherwise. */
export async function createUser(
  data: Partial<Prisma.UserUncheckedCreateInput> = {},
) {
  const user = await db.user.create({
    data: { email: `${randomUUID()}@example.test`, plan: "PRO", ...data },
  });
  userIds.push(user.id);
  return user;
}

/** A published space with a thank-you page and one visible testimonial. */
export async function createSpaceFor(
  userId: string,
  data: Partial<Prisma.SpaceUncheckedCreateInput> = {},
) {
  return db.space.create({
    data: {
      name: `test-${randomUUID()}`,
      headerTitle: "Title",
      headerSubtitle: "Subtitle",
      collectionType: "TEXT_AND_VIDEO",
      collectStar: false,
      isPublished: true,
      createdById: userId,
      thankyouSpace: { create: { title: "Thanks", message: "Message" } },
      feedbacks: {
        create: {
          answer: "A testimonial",
          name: "Visitor",
          email: "visitor@example.test",
          rating: 0,
          permission: true,
          feedbackType: "TEXT",
          addToWallOfLove: true,
        },
      },
      ...data,
    },
    include: { thankyouSpace: true, feedbacks: true, questions: true },
  });
}

/** Removes only the rows these tests created: CI shares the database. */
export async function deleteFixtures() {
  await db.space.deleteMany({ where: { createdById: { in: userIds } } });
  await db.user.deleteMany({ where: { id: { in: userIds } } });
  userIds.length = 0;
}
