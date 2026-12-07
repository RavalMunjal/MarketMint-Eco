"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  hasHydrated: boolean;
  syncedUserId: string | null;
  setHasHydrated: (value: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (ids: string[]) => void;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,
      syncedUserId: null,

      setHasHydrated: (value) => set({ hasHydrated: value }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),

      setItems: (ids) => set({ productIds: Array.from(new Set(ids)) }),

      addItem: (productId) => {
        const current = get().productIds;
        if (!current.includes(productId)) {
          set({ productIds: [...current, productId] });
        }
      },

      removeItem: (productId) => {
        set({
          productIds: get().productIds.filter((id) => id !== productId),
        });
      },

      toggleItem: (productId) => {
        const current = get().productIds;
        if (current.includes(productId)) {
          set({ productIds: current.filter((id) => id !== productId) });
        } else {
          set({ productIds: [...current, productId] });
        }
      },

      isWishlisted: (productId) => get().productIds.includes(productId),

      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: "marketmint-wishlist",
      partialize: (state) => ({
        productIds: state.productIds,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
