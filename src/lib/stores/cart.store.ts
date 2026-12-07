"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  isSyncing: boolean;
  syncError: string | null;
  syncedUserId: string | null;
  setHasHydrated: (value: boolean) => void;
  setSyncing: (value: boolean) => void;
  setSyncError: (message: string | null) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: CartItemDTO, maxProductStock?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string, maxProductStock?: number) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
}

function getCombinedProductQty(
  items: CartItemDTO[],
  productId: string,
  excludeVariant?: string
): number {
  return items.reduce((sum, entry) => {
    if (entry.productId === productId && entry.variant !== excludeVariant) {
      return sum + entry.quantity;
    }
    return sum;
  }, 0);
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      isSyncing: false,
      syncError: null,
      syncedUserId: null,

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setSyncing: (value) => set({ isSyncing: value }),
      setSyncError: (message) => set({ syncError: message }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),

      setItems: (items) => set({ items, syncError: null }),

      addItem: (newItem, maxProductStock) => {
        const items = get().items;
        const variantKey = (newItem.variant || "").trim();
        const existingIndex = items.findIndex(
          (i) => i.productId === newItem.productId && i.variant === variantKey
        );

        const productCap = maxProductStock ?? newItem.stock;
        const otherVariantsQty = getCombinedProductQty(
          items,
          newItem.productId,
          variantKey
        );
        const maxAllowedForThisVariant = Math.max(
          0,
          Math.min(newItem.stock, productCap - otherVariantsQty)
        );

        if (maxAllowedForThisVariant <= 0) {
          return;
        }

        if (existingIndex > -1) {
          const updated = items.map((item, idx) => {
            if (idx !== existingIndex) return item;
            const nextQty = Math.min(
              item.quantity + newItem.quantity,
              maxAllowedForThisVariant
            );
            return {
              ...item,
              price: newItem.price,
              stock: newItem.stock,
              image: newItem.image || item.image,
              quantity: Math.max(1, nextQty),
            };
          });
          set({ items: updated, syncError: null });
          return;
        }

        const initialQty = Math.max(
          1,
          Math.min(newItem.quantity, maxAllowedForThisVariant)
        );
        set({
          items: [
            ...items,
            {
              ...newItem,
              variant: variantKey,
              quantity: initialQty,
            },
          ],
          syncError: null,
        });
      },

      removeItem: (productId, variant = "") => {
        const variantKey = variant.trim();
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.variant === variantKey)
          ),
          syncError: null,
        });
      },

      increaseQuantity: (productId, variant = "", maxProductStock) => {
        const variantKey = variant.trim();
        const items = get().items;
        const target = items.find(
          (i) => i.productId === productId && i.variant === variantKey
        );
        if (!target) return;

        const otherQty = getCombinedProductQty(items, productId, variantKey);
        const maxCap = maxProductStock ?? target.stock;
        const allowedMax = Math.min(target.stock, Math.max(0, maxCap - otherQty));

        if (target.quantity >= allowedMax) {
          return;
        }

        set({
          items: items.map((i) =>
            i.productId === productId && i.variant === variantKey
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
          syncError: null,
        });
      },

      decreaseQuantity: (productId, variant = "") => {
        const variantKey = variant.trim();
        const items = get().items;
        set({
          items: items.map((i) =>
            i.productId === productId && i.variant === variantKey
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
          syncError: null,
        });
      },

      clearCart: () => set({ items: [], syncError: null }),
    }),
    {
      name: "marketmint-cart",
      partialize: (state) => ({
        items: state.items,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
