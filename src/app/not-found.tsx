import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EE] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E5DF] bg-white p-8 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          404 Not Found
        </p>
        <h1 className="text-2xl font-bold text-[#183C32]">Page not found</h1>
        <p className="text-sm text-[#525e58]">
          The MarketMint page you are looking for does not exist or may have
          moved.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
          >
            Go Home
          </Link>
          <Link
            href="/products"
            className="rounded-lg border border-[#E2E5DF] bg-white px-5 py-2.5 text-sm font-semibold text-[#202824]"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
