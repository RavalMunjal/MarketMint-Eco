import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatOrderStatus, getOrderStatusBadgeClass } from "@/lib/order-status";
import { formatINR } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";

export const metadata: Metadata = {
  title: "Order Placed Successfully",
};

interface OrderSuccessPageProps {
  params: Promise<{ id: string }>;
}

async function OrderSuccessContent({ params }: OrderSuccessPageProps) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderByIdForActor(id, user);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[#E2E5DF] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4 border-b border-[#E2E5DF] pb-6">
          <div className="rounded-full bg-[#DCE5DB] p-3 text-[#183C32]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#24734D]">
              Order Confirmed
            </p>
            <h1 className="text-2xl font-bold text-[#183C32]">
              Order placed successfully
            </h1>
            <p className="text-sm text-[#525e58]">
              Order Number:{" "}
              <span className="font-semibold text-[#202824]">
                {order.orderNumber}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F6F4EE] p-4">
          <div>
            <p className="text-xs text-[#6b7570]">Current Status</p>
            <span
              className={`mt-1 inline-flex rounded-md border px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusBadgeClass(order.status)}`}
            >
              {formatOrderStatus(order.status)}
            </span>
          </div>
          <div>
            <p className="text-xs text-[#6b7570]">Payment Method</p>
            <p className="mt-1 text-sm font-semibold text-[#183C32]">
              Cash on Delivery ({order.paymentMethod})
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6b7570]">Total Amount</p>
            <p className="mt-1 text-lg font-bold text-[#183C32]">
              {formatINR(order.total)}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-base font-bold text-[#183C32]">
            Shipping Address
          </h2>
          <p className="mt-1.5 text-sm text-[#525e58]">
            {order.shippingAddress.fullName} • {order.shippingAddress.phone}
            <br />
            {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} — {order.shippingAddress.pincode}
          </p>
        </div>

        <div>
          <h2 className="text-base font-bold text-[#183C32]">
            Purchased Items
          </h2>
          <ul className="mt-3 divide-y divide-[#E2E5DF] rounded-xl border border-[#E2E5DF]">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex items-center gap-3 p-3.5"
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
                    {item.quantity} × {formatINR(item.price)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#183C32]">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5 border-t border-[#E2E5DF] pt-4 text-sm">
          <div className="flex justify-between text-[#525e58]">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#525e58]">
            <span>Shipping Fee</span>
            <span>
              {order.shippingFee === 0 ? "Free" : formatINR(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-[#183C32]">
            <span>Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/orders/${order.id}`}
            className="rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
          >
            View Order
          </Link>
          <Link
            href="/products"
            className="rounded-lg border border-[#E2E5DF] bg-white px-5 py-2.5 text-sm font-semibold text-[#202824] hover:border-[#183C32]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-10">
          <div className="h-96 animate-pulse rounded-2xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}
