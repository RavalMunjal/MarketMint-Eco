import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import { formatOrderStatus, getOrderStatusBadgeClass } from "@/lib/order-status";
import { formatINR } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";

export const metadata: Metadata = {
  title: "My Orders",
};

const ORDER_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

interface OrdersPageProps {
  searchParams: Promise<{ filter?: string }>;
}

async function OrdersListContent({ searchParams }: OrdersPageProps) {
  const user = await requireUser("/orders");
  const params = await searchParams;
  const activeFilter = params.filter || "all";

  const orders = await getUserOrders(user.id, activeFilter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
            Order History
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#183C32]">My Orders</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {ORDER_FILTERS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.key === "all" ? "/orders" : `/orders?filter=${tab.key}`}
                className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-[#183C32] bg-[#183C32] text-white"
                    : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E5DF] bg-white p-12 text-center">
          <Package className="mx-auto h-11 w-11 text-[#183C32]/50" />
          <h2 className="mt-4 text-xl font-bold text-[#183C32]">
            No orders found
          </h2>
          <p className="mt-1.5 text-sm text-[#525e58]">
            {activeFilter === "all"
              ? "You have not placed any orders yet."
              : "No orders match this status filter."}
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const totalItemsCount = order.items.reduce(
              (sum, i) => sum + i.quantity,
              0
            );

            return (
              <article
                key={order.id}
                className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5DF] pb-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[#183C32]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#6b7570]">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusBadgeClass(order.status)}`}
                    >
                      {formatOrderStatus(order.status)}
                    </span>
                    <Link
                      href={`/orders/${order.id}`}
                      className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3.5 py-1.5 text-xs font-semibold text-[#183C32] hover:border-[#183C32]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    {order.items.slice(0, 4).map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="h-12 w-12 overflow-hidden rounded-lg border border-[#E2E5DF] bg-[#F6F4EE]"
                      >
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <span className="text-xs font-medium text-[#525e58]">
                        +{order.items.length - 4} more
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#6b7570]">
                      {totalItemsCount}{" "}
                      {totalItemsCount === 1 ? "item" : "items"} • COD
                    </p>
                    <p className="text-lg font-bold text-[#183C32]">
                      {formatINR(order.total)}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage({ searchParams }: OrdersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="h-72 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <OrdersListContent searchParams={searchParams} />
    </Suspense>
  );
}
