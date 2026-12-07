import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-helpers";
import { CheckoutForm } from "@/components/forms/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
};

async function CheckoutContent() {
  const user = await requireUser("/checkout");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Cash on Delivery
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183C32]">Checkout</h1>
      </div>

      <CheckoutForm userId={user.id} defaultName={user.name} />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="h-96 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
