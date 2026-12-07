"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getApiUser } from "@/lib/auth-helpers";
import { formatZodErrors } from "@/lib/validations/common";
import {
  orderStatusActionSchema,
  shippingAddressSchema,
  type OrderStatusActionInput,
  type ShippingAddressInput,
} from "@/lib/validations/order.validation";
import {
  createOrderFromUserCart,
  ServiceError,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import type { ActionResult, OrderDTO } from "@/types";

export async function placeOrderAction(
  input: ShippingAddressInput
): Promise<ActionResult<{ orderId: string; orderNumber: string }>> {
  try {
    const user = await getApiUser();
    if (!user) {
      return {
        success: false,
        message: "Please sign in to place your order.",
      };
    }

    const parsed = shippingAddressSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please check your shipping address details.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const order = await createOrderFromUserCart(user, parsed.data);

    updateTag("products");
    updateTag("home");
    revalidatePath("/cart");
    revalidatePath("/checkout");
    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return {
      success: true,
      message: "Order placed successfully.",
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return {
      success: false,
      message: "Failed to place order. Please try again.",
    };
  }
}

export async function updateOrderStatusAction(
  input: OrderStatusActionInput
): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await getApiUser();
    if (!user) {
      return {
        success: false,
        message: "Authentication required.",
      };
    }

    const parsed = orderStatusActionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid order action input.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const updatedOrder = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      nextStatus: parsed.data.nextStatus,
      actorUser: user,
      reason: parsed.data.reason,
    });

    updateTag("products");
    updateTag("home");
    revalidatePath("/orders");
    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: "Order status updated successfully.",
      data: updatedOrder,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return {
      success: false,
      message: "Could not update order status.",
    };
  }
}
