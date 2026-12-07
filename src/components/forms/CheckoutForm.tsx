"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Banknote, Lock, ShoppingBag } from "lucide-react";
import { placeOrderAction } from "@/actions/order.actions";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/order.validation";
import { useCartStore } from "@/lib/stores/cart.store";
import { calculateShippingFee, formatINR } from "@/lib/shipping";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProductImage } from "@/components/ui/ProductImage";

interface CheckoutFormProps {
  userId: string;
  defaultName: string;
}

export function CheckoutForm({ userId, defaultName }: CheckoutFormProps) {
  const router = useRouter();

  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const syncedUserId = useCartStore((s) => s.syncedUserId);
  const clearCart = useCartStore((s) => s.clearCart);

  const [serverError, setServerError] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const syncPending = !hasHydrated || isSyncing || syncedUserId !== userId;

  if (syncPending) {
    return (
      <div className="rounded-xl border border-[#E2E5DF] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#183C32]">
          Synchronizing your shopping cart with your account...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E5DF] bg-white p-12 text-center">
        <ShoppingBag className="mx-auto h-11 w-11 text-[#183C32]/50" />
        <h2 className="mt-4 text-xl font-bold text-[#183C32]">
          Your cart is empty
        </h2>
        <p className="mt-1.5 text-sm text-[#525e58]">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  async function onSubmit(data: ShippingAddressInput) {
    if (isSubmittingOrder) {
      return;
    }

    setIsSubmittingOrder(true);
    setServerError("");

    const result = await placeOrderAction(data);

    if (!result.success || !result.data) {
      setServerError(result.message || "Could not place order.");
      setIsSubmittingOrder(false);
      return;
    }

    // Clear local Zustand cart only after confirmed order creation
    clearCart();
    router.replace(`/orders/${result.data.orderId}/success`);
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      noValidate
    >
      {/* Left: Shipping Address & Payment Method */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#183C32]">
            Shipping Address
          </h2>

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#f3c6c2] bg-[#fdeceb] p-3 text-sm text-[#B42318]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="fullName"
              label="Full Name"
              placeholder="Recipient full name"
              error={errors.fullName?.message}
              {...register("fullName")}
            />

            <Input
              id="phone"
              label="Phone Number"
              placeholder="10-digit Indian mobile"
              error={errors.phone?.message}
              {...register("phone")}
            />
          </div>

          <Input
            id="addressLine"
            label="Address Line"
            placeholder="House no., street, landmark"
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              id="city"
              label="City"
              placeholder="Ahmedabad"
              error={errors.city?.message}
              {...register("city")}
            />
            <Input
              id="state"
              label="State"
              placeholder="Gujarat"
              error={errors.state?.message}
              {...register("state")}
            />
            <Input
              id="pincode"
              label="Pincode"
              placeholder="380001"
              error={errors.pincode?.message}
              {...register("pincode")}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#183C32]">Payment Method</h2>
          <div className="flex items-start gap-3 rounded-lg border border-[#183C32] bg-[#F6F4EE] p-4">
            <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-[#183C32]" />
            <div>
              <p className="text-sm font-semibold text-[#183C32]">
                Cash on Delivery (COD)
              </p>
              <p className="mt-0.5 text-xs text-[#525e58]">
                Pay in cash or UPI upon delivery. Cash on Delivery is the only
                supported payment method on MarketMint.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Order Summary */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#183C32]">Order Summary</h2>

          <ul className="divide-y divide-[#E2E5DF]">
            {items.map((item) => (
              <li
                key={`${item.productId}::${item.variant}`}
                className="flex items-center gap-3 py-3"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F6F4EE]">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#202824]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#525e58]">
                    {item.variant ? `${item.variant} • ` : ""}Qty:{" "}
                    {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#183C32]">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-[#E2E5DF] pt-4 text-sm">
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
              <span>Total Payable (COD)</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmittingOrder}
            className="w-full"
          >
            <Lock className="h-4 w-4" />
            {isSubmittingOrder ? "Placing Order..." : "Place Order (COD)"}
          </Button>
        </div>
      </aside>
    </form>
  );
}
