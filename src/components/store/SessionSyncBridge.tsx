"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { CartItemDTO } from "@/types";

// Sequential lock counter to prevent out-of-order cart API responses
let latestSaveCounter = 0;

export async function persistAuthenticatedCart(items: CartItemDTO[]) {
  const requestId = ++latestSaveCounter;
  const store = useCartStore.getState();
  store.setSyncError(null);

  try {
    const response = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          productId: item.productId,
          variant: item.variant || "",
          quantity: item.quantity,
        })),
      }),
    });

    if (!response.ok) {
      if (requestId === latestSaveCounter) {
        store.setSyncError("Could not save cart changes to your account.");
      }
      return;
    }

    const data = (await response.json()) as { items?: CartItemDTO[] };
    if (requestId === latestSaveCounter && Array.isArray(data.items)) {
      store.setItems(data.items);
    }
  } catch {
    if (requestId === latestSaveCounter) {
      store.setSyncError("Network error while saving your cart.");
    }
  }
}

export async function persistAuthenticatedWishlist(productIds: string[]) {
  try {
    await fetch("/api/wishlist", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds, mode: "replace" }),
    });
  } catch {
    // Non-blocking wishlist sync
  }
}

export function SessionSyncBridge() {
  const { data: session, status } = useSession();

  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const syncedCartUserId = useCartStore((s) => s.syncedUserId);
  const setCartItems = useCartStore((s) => s.setItems);
  const setCartSyncing = useCartStore((s) => s.setSyncing);
  const setCartSyncError = useCartStore((s) => s.setSyncError);
  const setSyncedCartUserId = useCartStore((s) => s.setSyncedUserId);
  const clearCart = useCartStore((s) => s.clearCart);

  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const syncedWishlistUserId = useWishlistStore((s) => s.syncedUserId);
  const setWishlistItems = useWishlistStore((s) => s.setItems);
  const setSyncedWishlistUserId = useWishlistStore((s) => s.setSyncedUserId);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);

  const inFlightUserRef = useRef<string | null>(null);
  const inFlightWishlistRef = useRef<string | null>(null);

  useEffect(() => {
    if (!cartHydrated || status === "loading") {
      return;
    }

    const userId = session?.user?.id || null;

    if (status === "unauthenticated" || !userId) {
      if (syncedCartUserId !== null) {
        clearCart();
        setSyncedCartUserId(null);
      }
      inFlightUserRef.current = null;
      return;
    }

    if (inFlightUserRef.current === userId) {
      return;
    }

    let cancelled = false;
    inFlightUserRef.current = userId;

    async function runCartSync() {
      setCartSyncing(true);
      setCartSyncError(null);

      try {
        const shouldMergeGuest = syncedCartUserId !== userId;
        const guestItems = useCartStore.getState().items;

        const response = shouldMergeGuest
          ? await fetch("/api/cart?mode=merge", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                items: guestItems.map((item) => ({
                  productId: item.productId,
                  variant: item.variant || "",
                  quantity: item.quantity,
                })),
              }),
            })
          : await fetch("/api/cart", { method: "GET" });

        if (!response.ok) {
          throw new Error("Sync failed");
        }

        const data = (await response.json()) as { items?: CartItemDTO[] };
        if (!cancelled && Array.isArray(data.items)) {
          setCartItems(data.items);
          setSyncedCartUserId(userId);
        }
      } catch {
        if (!cancelled) {
          setCartSyncError("Could not synchronize your cart.");
          inFlightUserRef.current = null;
        }
      } finally {
        if (!cancelled) {
          setCartSyncing(false);
        }
      }
    }

    runCartSync();

    return () => {
      cancelled = true;
    };
  }, [
    cartHydrated,
    status,
    session?.user?.id,
    syncedCartUserId,
    clearCart,
    setCartItems,
    setCartSyncError,
    setCartSyncing,
    setSyncedCartUserId,
  ]);

  useEffect(() => {
    if (!wishlistHydrated || status === "loading") {
      return;
    }

    const userId = session?.user?.id || null;

    if (status === "unauthenticated" || !userId) {
      if (syncedWishlistUserId !== null) {
        clearWishlist();
        setSyncedWishlistUserId(null);
      }
      inFlightWishlistRef.current = null;
      return;
    }

    if (syncedWishlistUserId === userId || inFlightWishlistRef.current === userId) {
      return;
    }

    let cancelled = false;
    inFlightWishlistRef.current = userId;

    async function syncWishlist() {
      try {
        const guestWishlist = useWishlistStore.getState().productIds;
        const response = await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds: guestWishlist, mode: "merge" }),
        });
        if (!response.ok) {
          inFlightWishlistRef.current = null;
          return;
        }
        const data = (await response.json()) as { productIds?: string[] };
        if (!cancelled && Array.isArray(data.productIds)) {
          setWishlistItems(data.productIds);
          setSyncedWishlistUserId(userId);
        }
      } catch {
        inFlightWishlistRef.current = null;
      }
    }

    syncWishlist();

    return () => {
      cancelled = true;
    };
  }, [
    wishlistHydrated,
    status,
    session?.user?.id,
    syncedWishlistUserId,
    clearWishlist,
    setWishlistItems,
    setSyncedWishlistUserId,
  ]);

  return null;
}
