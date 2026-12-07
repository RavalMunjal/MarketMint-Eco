import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Your Bag
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183C32]">
          Shopping Cart
        </h1>
      </div>

      <CartView />
    </div>
  );
}
