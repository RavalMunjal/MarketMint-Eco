"use server";

import { getApiUser } from "@/lib/auth-helpers";
import { formatZodErrors } from "@/lib/validations/common";
import {
  cartSyncSchema,
  type CartItemInput,
} from "@/lib/validations/cart.validation";
import {
  mergeGuestCartWithUserCart,
  saveUserCart,
} from "@/lib/services/cart.service";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartOnLoginAction(
  guestItems: CartItemInput[]
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await getApiUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = cartSyncSchema.safeParse({ items: guestItems });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid cart data.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const merged = await mergeGuestCartWithUserCart(user.id, parsed.data.items);
    return {
      success: true,
      message: "Cart synchronized.",
      data: merged,
    };
  } catch {
    return {
      success: false,
      message: "Failed to synchronize cart.",
    };
  }
}

export async function saveCartAction(
  items: CartItemInput[]
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await getApiUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = cartSyncSchema.safeParse({ items });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid cart items.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const saved = await saveUserCart(user.id, parsed.data.items);
    return {
      success: true,
      message: "Cart saved.",
      data: saved,
    };
  } catch {
    return {
      success: false,
      message: "Failed to save cart changes.",
    };
  }
}
