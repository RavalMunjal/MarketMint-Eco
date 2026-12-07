import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Policies",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Store Policies
        </p>
        <h1 className="text-3xl font-bold text-[#183C32]">
          Terms & Store Policies
        </h1>
        <p className="text-sm text-[#525e58]">
          Clear rules governing orders, payments, shipping, cancellations, and
          returns on MarketMint.
        </p>
      </div>

      <div className="space-y-5 rounded-xl border border-[#E2E5DF] bg-white p-6 sm:p-8">
        <section className="space-y-1.5">
          <h2 className="text-lg font-bold text-[#183C32]">
            1. Payment Method
          </h2>
          <p className="text-sm leading-relaxed text-[#525e58]">
            MarketMint currently supports Cash on Delivery (COD) only. Order
            totals are always computed on the server using current MongoDB
            product prices at the time of checkout.
          </p>
        </section>

        <section className="space-y-1.5 border-t border-[#E2E5DF] pt-4">
          <h2 className="text-lg font-bold text-[#183C32]">
            2. Shipping & Delivery Fees
          </h2>
          <p className="text-sm leading-relaxed text-[#525e58]">
            Orders with a subtotal of ₹1,499 or more qualify for free shipping.
            Orders below ₹1,499 include a flat ₹79 shipping fee.
          </p>
        </section>

        <section className="space-y-1.5 border-t border-[#E2E5DF] pt-4">
          <h2 className="text-lg font-bold text-[#183C32]">
            3. Order Cancellations
          </h2>
          <p className="text-sm leading-relaxed text-[#525e58]">
            Customers may cancel an order while its status is Pending or
            Confirmed, providing a cancellation reason. Once an order is
            Shipped or Delivered, it cannot be cancelled.
          </p>
        </section>

        <section className="space-y-1.5 border-t border-[#E2E5DF] pt-4">
          <h2 className="text-lg font-bold text-[#183C32]">
            4. 7-Day Return Policy
          </h2>
          <p className="text-sm leading-relaxed text-[#525e58]">
            Customers may request a return for Delivered orders within 7 days of
            the delivery timestamp with a reason. Approved returns restore
            product stock and record a matching refund entry.
          </p>
        </section>

        <section className="space-y-1.5 border-t border-[#E2E5DF] pt-4">
          <h2 className="text-lg font-bold text-[#183C32]">
            5. Verified Reviews
          </h2>
          <p className="text-sm leading-relaxed text-[#525e58]">
            Product reviews are limited to one review per user per product and
            require at least one Delivered order containing that product.
          </p>
        </section>
      </div>
    </div>
  );
}
