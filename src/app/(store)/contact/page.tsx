import type { Metadata } from "next";
import Link from "next/link";
import { Clock, HelpCircle, Package } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact & Support",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Customer Help
        </p>
        <h1 className="text-3xl font-bold text-[#183C32]">
          Contact & Order Support
        </h1>
        <p className="text-sm text-[#525e58]">
          Need assistance with an order, cancellation, or return request? Use
          your MarketMint account tools below for fastest handling.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-2">
          <Package className="h-5 w-5 text-[#183C32]" />
          <h2 className="text-base font-bold text-[#183C32]">Order Tracking</h2>
          <p className="text-sm text-[#525e58]">
            Check real-time order statuses, timestamps, and shipping details in
            your account.
          </p>
          <Link
            href="/orders"
            className="inline-block pt-1 text-xs font-semibold text-[#183C32] underline underline-offset-4"
          >
            Go to My Orders
          </Link>
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-2">
          <Clock className="h-5 w-5 text-[#183C32]" />
          <h2 className="text-base font-bold text-[#183C32]">
            Cancellations & Returns
          </h2>
          <p className="text-sm text-[#525e58]">
            Orders in Pending or Confirmed state can be cancelled directly.
            Delivered orders can request a return within 7 days.
          </p>
          <Link
            href="/terms"
            className="inline-block pt-1 text-xs font-semibold text-[#183C32] underline underline-offset-4"
          >
            Read Terms & Policies
          </Link>
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-2">
          <HelpCircle className="h-5 w-5 text-[#183C32]" />
          <h2 className="text-base font-bold text-[#183C32]">
            Store Inquiries
          </h2>
          <p className="text-sm text-[#525e58]">
            Operating timezone: Asia/Kolkata (IST). Sign in to manage your
            profile, wishlist, and order actions.
          </p>
          <Link
            href="/account"
            className="inline-block pt-1 text-xs font-semibold text-[#183C32] underline underline-offset-4"
          >
            View My Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
