import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import {
  formatOrderStatus,
  getOrderStatusBadgeClass,
  isTerminalStatus,
} from "@/lib/order-status";
import { formatINR } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";
import { OrderStatusActionsClient } from "@/components/orders/OrderStatusActionsClient";

export const metadata: Metadata = {
  title: "Admin Order Details",
};

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params;
  const { user, isAdmin } = await requireAdmin(`/admin/orders/${id}`);
  if (!isAdmin) return null;

  const order = await getOrderByIdForActor(id, user);
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#183C32] hover:text-[#C17C48]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E5DF] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
              Order Inspection
            </p>
            <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">
              {order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-[#525e58]">
              Customer: {order.customerName || order.shippingAddress.fullName} (
              {order.customerEmail || "N/A"})
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span
              className={`inline-flex rounded-md border px-3 py-1 text-xs font-semibold ${getOrderStatusBadgeClass(order.status)}`}
            >
              {formatOrderStatus(order.status)}
            </span>
            <p className="mt-1 text-xs text-[#6b7570]">
              Payment: {order.paymentMethod}
            </p>
          </div>
        </div>

        {/* Admin Status Transition Controls */}
        <div className="rounded-xl border border-[#E2E5DF] bg-[#F6F4EE] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#183C32]">
            Order Workflow Actions
          </h2>
          {isTerminalStatus(order.status) ? (
            <p className="text-xs text-[#525e58]">
              This order is in a terminal state (
              {formatOrderStatus(order.status)}). No further status changes are
              permitted.
            </p>
          ) : (
            <OrderStatusActionsClient
              orderId={order.id}
              currentStatus={order.status}
              deliveredAt={order.deliveredAt}
              actorRole="ADMIN"
            />
          )}
        </div>

        {/* Shipping Address */}
        <div className="rounded-xl border border-[#E2E5DF] p-4 space-y-1">
          <h2 className="text-sm font-bold text-[#183C32]">Shipping Address</h2>
          <p className="text-sm text-[#202824]">
            {order.shippingAddress.fullName} • {order.shippingAddress.phone}
          </p>
          <p className="text-sm text-[#525e58]">
            {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} — {order.shippingAddress.pincode}
          </p>
        </div>

        {/* Purchased Items */}
        <div>
          <h2 className="text-base font-bold text-[#183C32]">
            Purchased Items
          </h2>
          <ul className="mt-3 divide-y divide-[#E2E5DF] rounded-xl border border-[#E2E5DF]">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex items-center gap-4 p-4"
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
                    {item.variant ? `Option: ${item.variant} • ` : ""}Qty:{" "}
                    {item.quantity} × {formatINR(item.price)}
                  </p>
                </div>
                <p className="text-sm font-bold text-[#183C32]">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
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
          <div className="flex justify-between border-t border-[#E2E5DF] pt-2 text-base font-bold text-[#183C32]">
            <span>Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="border-t border-[#E2E5DF] pt-5">
          <h2 className="text-base font-bold text-[#183C32]">
            Complete Status Timeline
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
