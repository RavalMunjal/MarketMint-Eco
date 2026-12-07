import { z } from "zod";

export const reviewSchema = z.object({
  productId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID."),
  rating: z
    .number({ message: "Rating must be a number." })
    .int("Rating must be between 1 and 5.")
    .min(1, "Minimum rating is 1 star.")
    .max(5, "Maximum rating is 5 stars."),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters.")
    .max(1000, "Review comment cannot exceed 1000 characters."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
