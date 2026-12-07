import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="no-print mt-auto border-t border-[#E2E5DF] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <Link href="/" className="inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.svg"
                alt="MarketMint"
                className="h-8 w-auto"
              />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#525e58]">
              Better finds. Better living. Shop thoughtful everyday essentials
              with straightforward Cash on Delivery checkout and transparent
              order tracking.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#183C32]">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#525e58]">
              <li>
                <Link href="/products" className="hover:text-[#183C32]">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#183C32]">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#183C32]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#183C32]">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#183C32]">Information</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#525e58]">
              <li>
                <Link href="/about" className="hover:text-[#183C32]">
                  About MarketMint
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#183C32]">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#183C32]">
                  Terms & Policies
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-[#183C32]">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#E2E5DF] pt-6 text-xs text-[#6b7570] sm:flex-row sm:items-center">
          <p>MarketMint Storefront — Cash on Delivery across India.</p>
          <p>Free shipping on orders of ₹1,499 or more.</p>
        </div>
      </div>
    </footer>
  );
}
