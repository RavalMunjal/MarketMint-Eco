import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";
import type { OrderStatus } from "@/types";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name cannot exceed 80 characters."),
  phone: z
    .string()
    .trim()
    .regex(
      /^[6-9]\d{9}$/,
      "Enter a valid 10-digit Indian mobile number starting with 6-9."
    ),
  addressLine: z
    .string()
    .trim()
    .min(8, "Please enter a complete street/house address.")
    .max(250, "Address line is too long."),
  city: z
    .string()
    .trim()
    .min(2, "City is required.")
    .max(60, "City name is too long."),
  state: z
    .string()
    .trim()
    .min(2, "State is required.")
    .max(60, "State name is too long."),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian pincode."),
});

export const orderStatusActionSchema = z.object({
  orderId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID."),
  nextStatus: z.enum(ORDER_STATUSES as [OrderStatus, ...OrderStatus[]]),
  reason: z.string().trim().max(400, "Reason cannot exceed 400 characters.").optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type OrderStatusActionInput = z.infer<typeof orderStatusActionSchema>;
