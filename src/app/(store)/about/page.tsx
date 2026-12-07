import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, CheckCircle2, RotateCcw, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "About MarketMint",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          About Us
        </p>
        <h1 className="text-3xl font-bold text-[#183C32] sm:text-4xl">
          Better finds. Better living.
        </h1>
        <p className="text-base leading-relaxed text-[#525e58]">
          MarketMint is a curated multi-category e-commerce storefront focused on
          clear product details, real-time stock transparency, verified buyer
          feedback, and simple Cash on Delivery shopping.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-2">
          <Banknote className="h-6 w-6 text-[#183C32]" />
          <h2 className="text-lg font-bold text-[#183C32]">
            Cash on Delivery Only
          </h2>
          <p className="text-sm text-[#525e58]">
            Place orders without online card risk and pay when your package
            arrives.
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-2">
          <Truck className="h-6 w-6 text-[#183C32]" />
          <h2 className="text-lg font-bold text-[#183C32]">
            Clear Shipping Pricing
          </h2>
          <p className="text-sm text-[#525e58]">
            Orders of ₹1,499 or more ship free; smaller orders include a flat
            ₹79 delivery fee.
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-2">
          <CheckCircle2 className="h-6 w-6 text-[#183C32]" />
          <h2 className="text-lg font-bold text-[#183C32]">
            Verified Purchase Reviews
          </h2>
          <p className="text-sm text-[#525e58]">
            Only authenticated customers whose orders were delivered can submit
            or edit product reviews.
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-2">
          <RotateCcw className="h-6 w-6 text-[#183C32]" />
          <h2 className="text-lg font-bold text-[#183C32]">
            7-Day Return Window
          </h2>
          <p className="text-sm text-[#525e58]">
            Eligible delivered orders can request a return directly from the
            order details page within 7 days.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#183C32]">
            Ready to explore the catalog?
          </h2>
          <p className="text-sm text-[#525e58]">
            Browse all active products across departments.
          </p>
        </div>
        <Link
          href="/products"
          className="rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
        >
          Shop Products
        </Link>
      </div>
    </div>
  );
}
