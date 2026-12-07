import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-[#E2E5DF] bg-white p-8 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Order Unavailable
        </p>
        <h1 className="text-2xl font-bold text-[#183C32]">Order not found</h1>
        <p className="text-sm text-[#525e58]">
          This order does not exist or belongs to a different account.
        </p>
        <Link
          href="/orders"
          className="inline-flex rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
        >
          Back to My Orders
        </Link>
      </div>
    </div>
  );
}
