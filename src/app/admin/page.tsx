import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatOrderStatus, getOrderStatusBadgeClass } from "@/lib/order-status";
import { formatINR } from "@/lib/shipping";
import { RevenueChart } from "@/components/admin/RevenueChart";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const { isAdmin } = await requireAdmin("/admin");
  if (!isAdmin) {
    return null;
  }

  const stats = await getAdminDashboardStats();

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenueStats.today },
    { label: "Yesterday's Revenue", value: stats.revenueStats.yesterday },
    { label: "This Week", value: stats.revenueStats.thisWeek },
    { label: "Last Week", value: stats.revenueStats.lastWeek },
    { label: "This Month", value: stats.revenueStats.thisMonth },
    { label: "Total Net Revenue", value: stats.revenueStats.total },
  ];

  const orderCards = [
    { label: "Total Orders", value: stats.orderStats.totalOrders },
    { label: "Pending Orders", value: stats.orderStats.pendingOrders },
    {
      label: "Confirmed & Shipped",
      value: stats.orderStats.confirmedAndShippedOrders,
    },
    { label: "Delivered Orders", value: stats.orderStats.deliveredOrders },
    {
      label: "Cancelled & Rejected",
      value: stats.orderStats.cancelledAndRejectedOrders,
    },
    {
      label: "Return Requests",
      value: stats.orderStats.returnRequestsPending,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
            Overview
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex gap-2">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-[#183C32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112b24]"
          >
            + Add Product
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-lg border border-[#E2E5DF] bg-white px-4 py-2 text-xs font-semibold text-[#202824] hover:border-[#183C32]"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Revenue Ledger Cards */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#525e58]">
          Revenue Ledger (Asia/Kolkata)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-[#E2E5DF] bg-white p-4"
            >
              <p className="text-xs font-medium text-[#525e58]">{card.label}</p>
              <p className="mt-1.5 text-xl font-bold text-[#183C32]">
                {formatINR(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order & Store Counts */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#525e58]">
          Order & Catalog Metrics
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-[#E2E5DF] bg-white p-4"
            >
              <p className="text-xs text-[#525e58]">{card.label}</p>
              <p className="mt-1 text-xl font-bold text-[#202824]">
                {card.value}
              </p>
            </div>
          ))}
          <div className="rounded-xl border border-[#E2E5DF] bg-white p-4">
            <p className="text-xs text-[#525e58]">Total Products</p>
            <p className="mt-1 text-xl font-bold text-[#183C32]">
              {stats.totalProducts}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E5DF] bg-white p-4">
            <p className="text-xs text-[#525e58]">Customers</p>
            <p className="mt-1 text-xl font-bold text-[#183C32]">
              {stats.totalCustomers}
            </p>
          </div>
        </div>
      </section>

      {/* 7-Day Revenue Chart & Order Status Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RevenueChart data={stats.sevenDayChart} />
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-4 lg:col-span-5">
          <h2 className="text-base font-bold text-[#183C32]">
            Order Status Distribution
          </h2>
          <div className="space-y-2.5">
            {stats.statusDistribution.map((row) => {
              const percentage =
                stats.orderStats.totalOrders > 0
                  ? Math.round((row.count / stats.orderStats.totalOrders) * 100)
                  : 0;

              return (
                <div key={row.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#202824]">
                      {formatOrderStatus(row.status)}
                    </span>
                    <span className="font-semibold text-[#183C32]">
                      {row.count} ({percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F6F4EE]">
                    <div
                      style={{ width: `${percentage}%` }}
                      className="h-full rounded-full bg-[#183C32]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#183C32]">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#183C32] hover:text-[#C17C48]"
            >
              View all orders
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#525e58]">
              No orders have been placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E5DF] text-[#525e58]">
                    <th className="py-2 pr-3 font-semibold">Order</th>
                    <th className="py-2 pr-3 font-semibold">Customer</th>
                    <th className="py-2 pr-3 font-semibold">Total</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5DF]">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-2.5 pr-3 font-semibold text-[#183C32]">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-[#202824]">
                        {order.customerName || order.shippingAddress.fullName}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-[#202824]">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold ${getOrderStatusBadgeClass(order.status)}`}
                        >
                          {formatOrderStatus(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#183C32]">
              Low Stock Alerts (≤ 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#183C32] hover:text-[#C17C48]"
            >
              Manage products
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#525e58]">
              No active low-stock products right now.
            </p>
          ) : (
            <ul className="divide-y divide-[#E2E5DF]">
              {stats.lowStockProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="block truncate font-semibold text-[#202824] hover:text-[#183C32]"
                    >
                      {product.name}
                    </Link>
                    <p className="text-[#6b7570]">{product.category}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 font-semibold ${
                      product.stock === 0
                        ? "border-[#f3c6c2] bg-[#fdeceb] text-[#B42318]"
                        : "border-[#e8cbb4] bg-[#f8eadf] text-[#8f5428]"
                    }`}
                  >
                    {product.stock === 0
                      ? "Out of stock"
                      : `${product.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
