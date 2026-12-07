"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import {
  clearCartWithSync,
  decreaseCartQtyWithSync,
  increaseCartQtyWithSync,
  removeCartItemWithSync,
} from "@/lib/stores/cart-actions";
import {
  calculateShippingFee,
  FREE_SHIPPING_THRESHOLD,
  formatINR,
} from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";
import { Button } from "@/components/ui/Button";

export function CartView() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && Boolean(session?.user);

  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const syncError = useCartStore((s) => s.syncError);
  const syncedUserId = useCartStore((s) => s.syncedUserId);

  if (!hasHydrated) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        <div className="h-32 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const syncPending =
    isAuthenticated &&
    (isSyncing || syncedUserId !== (session?.user?.id || null));

  function handleCheckoutClick() {
    if (items.length === 0 || syncPending) {
      return;
    }

    if (!isAuthenticated) {
      router.push("/login?callbackUrl=%2Fcheckout");
      return;
    }

    router.push("/checkout");
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E5DF] bg-white p-12 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#183C32]/50" />
        <h2 className="mt-4 text-xl font-bold text-[#183C32]">
          Your shopping cart is empty
        </h2>
        <p className="mt-1.5 text-sm text-[#525e58]">
          Explore MarketMint products and add items to begin checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
        >
          Browse Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {syncError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-[#f3c6c2] bg-[#fdeceb] p-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items List */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between rounded-xl border border-[#E2E5DF] bg-white px-5 py-3.5">
            <span className="text-sm font-semibold text-[#202824]">
              {items.reduce((sum, i) => sum + i.quantity, 0)} items in cart
            </span>
            <button
              type="button"
              onClick={() => clearCartWithSync(isAuthenticated)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B42318] hover:underline cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Cart
            </button>
          </div>

          {items.map((item) => {
            const key = `${item.productId}::${item.variant}`;
            return (
              <div
                key={key}
                className="flex flex-col gap-4 rounded-xl border border-[#E2E5DF] bg-white p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#F6F4EE]"
                >
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="block truncate text-base font-semibold text-[#183C32] hover:text-[#C17C48]"
                  >
                    {item.name}
                  </Link>
                  {item.variant && (
                    <p className="text-xs font-medium text-[#525e58]">
                      Option: {item.variant}
                    </p>
                  )}
                  <p className="text-sm font-medium text-[#202824]">
                    Unit price: {formatINR(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-[#E2E5DF] bg-[#F6F4EE]">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        decreaseCartQtyWithSync(
                          item.productId,
                          item.variant,
                          isAuthenticated
                        )
                      }
                      aria-label={`Decrease quantity for ${item.name}`}
                      className="p-2 text-[#202824] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        increaseCartQtyWithSync(
                          item.productId,
                          item.variant,
                          isAuthenticated
                        )
                      }
                      aria-label={`Increase quantity for ${item.name}`}
                      className="p-2 text-[#202824] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-bold text-[#183C32]">
                      {formatINR(item.price * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        removeCartItemWithSync(
                          item.productId,
                          item.variant,
                          isAuthenticated
                        )
                      }
                      className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#B42318] hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#183C32]">Order Summary</h2>

            <div className="space-y-2.5 border-y border-[#E2E5DF] py-4 text-sm">
              <div className="flex justify-between text-[#525e58]">
                <span>Subtotal</span>
                <span className="font-medium text-[#202824]">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#525e58]">
                <span>Shipping Fee</span>
                <span className="font-medium text-[#202824]">
                  {shippingFee === 0 ? "Free" : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E2E5DF] pt-2.5 text-base font-bold text-[#183C32]">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {amountForFreeShipping > 0 ? (
              <p className="rounded-lg bg-[#F6F4EE] p-3 text-xs text-[#525e58]">
                Add{" "}
                <span className="font-semibold text-[#183C32]">
                  {formatINR(amountForFreeShipping)}
                </span>{" "}
                more to qualify for free shipping (orders ₹1,499+).
              </p>
            ) : (
              <p className="rounded-lg bg-[#DCE5DB]/60 p-3 text-xs font-medium text-[#183C32]">
                Your order qualifies for free shipping.
              </p>
            )}

            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={items.length === 0 || syncPending}
              onClick={handleCheckoutClick}
              className="w-full"
            >
              {syncPending ? "Syncing cart..." : "Proceed to Checkout"}
            </Button>

            <Link
              href="/products"
              className="block w-full rounded-lg border border-[#E2E5DF] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#202824] hover:border-[#183C32]"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
