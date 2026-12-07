import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-2xl border border-[#E2E5DF] bg-white p-10 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
        Unavailable
      </p>
      <h1 className="text-2xl font-bold text-[#183C32]">Product not found</h1>
      <p className="text-sm text-[#525e58]">
        This product may have been deactivated, removed, or the link is invalid.
      </p>
      <Link
        href="/products"
        className="inline-flex rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
      >
        Browse All Products
      </Link>
    </div>
  );
}
