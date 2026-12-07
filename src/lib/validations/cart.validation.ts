import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID."),
  variant: z.string().trim().max(80).default(""),
  quantity: z
    .number({ message: "Quantity must be a number." })
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(99, "Quantity cannot exceed 99."),
});

export const cartSyncSchema = z.object({
  items: z.array(cartItemInputSchema).max(100),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
