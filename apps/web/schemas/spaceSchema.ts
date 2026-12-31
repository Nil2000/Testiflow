import { CollectionType } from "@repo/db/enums";
import * as z from "zod";
import { isReservedSpaceSegment, toSpaceSlug } from "@/lib/routes";

export const spaceSchema = z.object({
  spaceName: z
    .string()
    .trim()
    .nonempty("Space name is required")
    .transform(toSpaceSlug)
    .pipe(
      z
        .string()
        .nonempty("Use at least one letter (a-z) or number")
        .refine((slug) => !isReservedSpaceSegment(slug), {
          message: "This name is reserved. Please choose another.",
        })
    ),
  logo: z.string().optional(),
  headerTitle: z.string().nonempty("Header title is required"),
  customMessage: z.string().nonempty("Custom message is required"),
  questionList: z.array(
    z.object({
      id: z.string(),
      title: z.string().nonempty("Question is required"),
      maxLength: z.number().int(),
    })
  ),
  collectionType: z.enum([
    CollectionType.TEXT,
    CollectionType.VIDEO,
    CollectionType.TEXT_AND_VIDEO,
  ]),
  collectStarRating: z.boolean(),
  // darkTheme: z.boolean().default(false),
});
/** The name is the public URL, so it cannot change after creation. */
export const updateSpaceSchema = spaceSchema.omit({ spaceName: true });
export const thankyouSchema = z.object({
  id: z.string().nonempty("ID is required"),
  title: z.string().nonempty("Title is required"),
  message: z.string().nonempty("Message is required"),
});
