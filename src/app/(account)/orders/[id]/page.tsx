import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import {
  formatOrderStatus,
  getOrderStatusBadgeClass,
} from "@/lib/order-status";
import { formatINR } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";
import { OrderStatusActionsClient } from "@/components/orders/OrderStatusActionsClient";
import { PrintOrderButton } from "@/components/orders/PrintOrderButton";

export const metadata: Metadata = {
  title: "Order Details",
};

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

async function OrderDetailContent({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrderByIdForActor(id, user);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#183C32] hover:text-[#C17C48]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>

        <PrintOrderButton />
      </div>

      <div className="print-only-container rounded-2xl border border-[#E2E5DF] bg-white p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E5DF] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
              MarketMint Order Summary
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#183C32]">
              {order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-[#6b7570]">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Kolkata",
              })}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span
              className={`inline-flex rounded-md border px-3 py-1 text-xs font-semibold ${getOrderStatusBadgeClass(order.status)}`}
            >
              {formatOrderStatus(order.status)}
            </span>
            <p className="mt-1.5 text-xs font-medium text-[#525e58]">
              Payment: Cash on Delivery (Pay on delivery)
            </p>
          </div>
        </div>

        {/* Customer Actions */}
        <OrderStatusActionsClient
          orderId={order.id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
          actorRole="USER"
        />

        {/* Shipping Address */}
        <div className="rounded-xl border border-[#E2E5DF] bg-[#F6F4EE] p-4">
          <h2 className="text-sm font-bold text-[#183C32]">Shipping Address</h2>
          <p className="mt-1 text-sm text-[#202824]">
            {order.shippingAddress.fullName} ({order.shippingAddress.phone})
          </p>
          <p className="text-sm text-[#525e58]">
            {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} — {order.shippingAddress.pincode}
          </p>
        </div>

        {/* Purchased Items */}
        <div>
          <h2 className="text-base font-bold text-[#183C32]">
            Purchased Products
          </h2>
          <ul className="mt-3 divide-y divide-[#E2E5DF] rounded-xl border border-[#E2E5DF]">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex items-center gap-4 p-4"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F6F4EE]">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="block truncate text-sm font-semibold text-[#183C32] hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#525e58]">
                    {item.variant ? `Option: ${item.variant} • ` : ""}Qty:{" "}
                    {item.quantity} × {formatINR(item.price)}
                  </p>
                </div>
                <p className="text-sm font-bold text-[#202824]">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <div className="space-y-2 border-t border-[#E2E5DF] pt-4 text-sm">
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
          <div className="flex justify-between border-t border-[#E2E5DF] pt-2 text-base font-bold text-[#183C32]">
            <span>Total ({order.paymentMethod})</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="no-print border-t border-[#E2E5DF] pt-6">
          <h2 className="text-base font-bold text-[#183C32]">
            Order Status Timeline
          </h2>
          <ol className="mt-4 space-y-4">
            {order.statusHistory.map((entry, idx) => (
              <li
                key={`${entry.status}-${idx}`}
                className="flex items-start gap-3 border-l-2 border-[#DCE5DB] pl-4"
              >
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#183C32]" />
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#183C32]">
                      {formatOrderStatus(entry.status)}
                    </span>
                    <span className="text-xs text-[#6b7570]">
                      by {entry.changedByName} ({entry.role})
                    </span>
                  </div>
                  <p className="text-xs text-[#525e58]">{entry.note}</p>
                  <p className="text-[11px] text-[#6b7570]">
                    {new Date(entry.changedAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="h-96 animate-pulse rounded-2xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
