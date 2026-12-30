import { z } from "zod";

const videoFeedbackSchema = z.object({
  videoUrl: z.string().url("Invalid URL").nonempty("Video URL is required"),
  name: z.string().nonempty("Name is required"),
  email: z.string().email("Invalid email").nonempty("Email is required"),
  // 0 means unrated: the space does not collect star ratings.
  rating: z
    .number()
    .int()
    .min(0)
    .max(5, "Rating must be at most 5"),
  permission: z
    .boolean()
    .refine((val) => val === true, "Permission is required to proceed"),
  imageUrl: z.string().optional(),
  profileImageUrl: z.string().optional(),
});

export type VideoFeedback = z.infer<typeof videoFeedbackSchema>;

export default videoFeedbackSchema;
