"use client";

import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import {
  persistAuthenticatedCart,
  persistAuthenticatedWishlist,
} from "@/components/store/SessionSyncBridge";
import type { CartItemDTO } from "@/types";

export async function addCartItemWithSync(
  item: CartItemDTO,
  isAuthenticated: boolean,
  maxProductStock?: number
) {
  useCartStore.getState().addItem(item, maxProductStock);
  if (isAuthenticated) {
    await persistAuthenticatedCart(useCartStore.getState().items);
  }
}

export async function removeCartItemWithSync(
  productId: string,
  variant: string,
  isAuthenticated: boolean
) {
  useCartStore.getState().removeItem(productId, variant);
  if (isAuthenticated) {
    await persistAuthenticatedCart(useCartStore.getState().items);
  }
}

export async function increaseCartQtyWithSync(
  productId: string,
  variant: string,
  isAuthenticated: boolean,
  maxProductStock?: number
) {
  useCartStore.getState().increaseQuantity(productId, variant, maxProductStock);
  if (isAuthenticated) {
    await persistAuthenticatedCart(useCartStore.getState().items);
  }
}

export async function decreaseCartQtyWithSync(
  productId: string,
  variant: string,
  isAuthenticated: boolean
) {
  useCartStore.getState().decreaseQuantity(productId, variant);
  if (isAuthenticated) {
    await persistAuthenticatedCart(useCartStore.getState().items);
  }
}

export async function clearCartWithSync(isAuthenticated: boolean) {
  useCartStore.getState().clearCart();
  if (isAuthenticated) {
    await persistAuthenticatedCart([]);
  }
}

export async function toggleWishlistWithSync(
  productId: string,
  isAuthenticated: boolean
) {
  useWishlistStore.getState().toggleItem(productId);
  if (isAuthenticated) {
    await persistAuthenticatedWishlist(useWishlistStore.getState().productIds);
  }
}

export function clearLocalSessionStores() {
  useCartStore.getState().clearCart();
  useCartStore.getState().setSyncedUserId(null);
  useWishlistStore.getState().clearWishlist();
  useWishlistStore.getState().setSyncedUserId(null);
}
