import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminOrders } from "@/lib/services/order.service";
import {
  formatOrderStatus,
  getOrderStatusBadgeClass,
  ORDER_STATUSES,
} from "@/lib/order-status";
import { formatINR } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Admin Orders",
};

interface AdminOrdersPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const { isAdmin } = await requireAdmin("/admin/orders");
  if (!isAdmin) return null;

  const params = await searchParams;
  // Default filter is Pending per assignment spec
  const activeStatus = params.status || "PENDING";
  const page = Math.max(1, Number(params.page) || 1);

  const result = await getAdminOrders({
    status: activeStatus,
    search: params.search,
    page,
    limit: 12,
  });

  const statusTabs: Array<{ key: string; label: string }> = [
    { key: "ALL", label: "All" },
    ...ORDER_STATUSES.map((s) => ({ key: s, label: formatOrderStatus(s) })),
  ];

  function buildTabHref(statusKey: string) {
    const qs = new URLSearchParams();
    qs.set("status", statusKey);
    if (params.search) qs.set("search", params.search);
    return `/admin/orders?${qs.toString()}`;
  }

  function buildPageHref(targetPage: number) {
    const qs = new URLSearchParams();
    qs.set("status", activeStatus);
    if (params.search) qs.set("search", params.search);
    qs.set("page", String(targetPage));
    return `/admin/orders?${qs.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Fulfillment
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">
          Order Management
        </h1>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => {
          const active = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildTabHref(tab.key)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#183C32] bg-[#183C32] text-white"
                  : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Search Form */}
      <form
        method="GET"
        action="/admin/orders"
        className="flex flex-col gap-3 rounded-xl border border-[#E2E5DF] bg-white p-4 sm:flex-row"
      >
        <input type="hidden" name="status" value={activeStatus} />
        <input
          type="search"
          name="search"
          defaultValue={params.search || ""}
          placeholder="Search by order number or customer email..."
          className="flex-1 rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3.5 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-[#183C32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#112b24] cursor-pointer"
          >
            Search
          </button>
          <Link
            href={`/admin/orders?status=${activeStatus}`}
            className="rounded-lg border border-[#E2E5DF] px-3 py-2 text-sm font-medium text-[#202824]"
          >
            Clear
          </Link>
        </div>
      </form>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E5DF] bg-white">
        {result.orders.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#202824]">
              No orders found in{" "}
              {activeStatus === "ALL"
                ? "any status"
                : formatOrderStatus(activeStatus as (typeof ORDER_STATUSES)[number])}
              .
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E5DF] bg-[#F6F4EE] text-xs uppercase text-[#525e58]">
                  <th className="px-4 py-3 font-semibold">Order #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5DF]">
                {result.orders.map((order) => {
                  const itemCount = order.items.reduce(
                    (sum, i) => sum + i.quantity,
                    0
                  );

                  return (
                    <tr key={order.id}>
                      <td className="px-4 py-3 font-semibold text-[#183C32]">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#202824]">
                        {order.customerName || order.shippingAddress.fullName}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#525e58]">
                        {order.customerEmail || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#525e58]">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#202824]">
                        {itemCount}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#202824]">
                        {formatINR(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded border px-2 py-0.5 text-xs font-semibold ${getOrderStatusBadgeClass(order.status)}`}
                        >
                          {formatOrderStatus(order.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="rounded-md border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-1.5 text-xs font-semibold text-[#183C32] hover:border-[#183C32]"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Link
                key={pageNum}
                href={buildPageHref(pageNum)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  pageNum === result.currentPage
                    ? "border-[#183C32] bg-[#183C32] text-white"
                    : "border-[#E2E5DF] bg-white text-[#202824]"
                }`}
              >
                {pageNum}
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
