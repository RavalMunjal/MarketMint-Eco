import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import { getISTDateKey, getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { escapeRegex, serializeProduct } from "@/lib/services/product.service";
import type { OrderDTO, OrderStatus, ProductDTO, UserRole } from "@/types";

export interface AdminDashboardStats {
  orderStats: {
    totalOrders: number;
    pendingOrders: number;
    confirmedAndShippedOrders: number;
    deliveredOrders: number;
    cancelledAndRejectedOrders: number;
    returnRequestsPending: number;
  };
  revenueStats: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
  };
  sevenDayChart: Array<{ label: string; key: string; amount: number }>;
  statusDistribution: Array<{ status: OrderStatus; count: number }>;
  totalProducts: number;
  totalCustomers: number;
  recentOrders: OrderDTO[];
  lowStockProducts: ProductDTO[];
}

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate<{ total: number }>([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);

  return result[0]?.total ?? 0;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connectToDatabase();

  const ranges = getRevenueDateRanges();

  const [
    statusCountsRaw,
    todayRev,
    yesterdayRev,
    thisWeekRev,
    lastWeekRev,
    thisMonthRev,
    totalRevResult,
    sevenDayEntries,
    totalProducts,
    totalCustomers,
    recentOrdersDocs,
    lowStockDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueInRange(ranges.today.start, ranges.today.end),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(ranges.thisWeek.start, ranges.thisWeek.end),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    sumRevenueInRange(ranges.thisMonth.start, ranges.thisMonth.end),
    RevenueEntry.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    RevenueEntry.find({
      createdAt: {
        $gte: ranges.lastSevenDays[0].start,
        $lte: ranges.lastSevenDays[6].end,
      },
    })
      .select("amount createdAt")
      .lean(),
    Product.countDocuments(),
    User.countDocuments({ role: "USER" }),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, updatedAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const statusMap = new Map<OrderStatus, number>();
  for (const row of statusCountsRaw) {
    statusMap.set(row._id, row.count);
  }

  const countOf = (status: OrderStatus) => statusMap.get(status) || 0;

  const totalOrders = Array.from(statusMap.values()).reduce(
    (sum, n) => sum + n,
    0
  );

  // Group 7-day ledger entries by Asia/Kolkata calendar day
  const dayTotals = new Map<string, number>();
  for (const entry of sevenDayEntries) {
    const key = getISTDateKey(new Date(entry.createdAt));
    dayTotals.set(key, (dayTotals.get(key) || 0) + entry.amount);
  }

  const sevenDayChart = ranges.lastSevenDays.map((day) => ({
    label: day.label,
    key: day.key,
    amount: dayTotals.get(day.key) || 0,
  }));

  const statusDistribution: Array<{ status: OrderStatus; count: number }> = [
    { status: "PENDING", count: countOf("PENDING") },
    { status: "CONFIRMED", count: countOf("CONFIRMED") },
    { status: "SHIPPED", count: countOf("SHIPPED") },
    { status: "DELIVERED", count: countOf("DELIVERED") },
    { status: "CANCELLED", count: countOf("CANCELLED") },
    { status: "REJECTED", count: countOf("REJECTED") },
    { status: "RETURN_REQUESTED", count: countOf("RETURN_REQUESTED") },
    { status: "RETURNED", count: countOf("RETURNED") },
    { status: "RETURN_REJECTED", count: countOf("RETURN_REJECTED") },
  ];

  return {
    orderStats: {
      totalOrders,
      pendingOrders: countOf("PENDING"),
      confirmedAndShippedOrders: countOf("CONFIRMED") + countOf("SHIPPED"),
      deliveredOrders: countOf("DELIVERED"),
      cancelledAndRejectedOrders: countOf("CANCELLED") + countOf("REJECTED"),
      returnRequestsPending: countOf("RETURN_REQUESTED"),
    },
    revenueStats: {
      today: todayRev,
      yesterday: yesterdayRev,
      thisWeek: thisWeekRev,
      lastWeek: lastWeekRev,
      thisMonth: thisMonthRev,
      total: totalRevResult[0]?.total ?? 0,
    },
    sevenDayChart,
    statusDistribution,
    totalProducts,
    totalCustomers,
    recentOrders: recentOrdersDocs.map((doc) => serializeOrder(doc)),
    lowStockProducts: lowStockDocs.map((doc) => serializeProduct(doc)),
  };
}

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  orderCount: number;
}

export async function getAdminUsersList(params: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  users: AdminUserSummary[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}> {
  await connectToDatabase();

  const limit = Math.max(1, Math.min(params.limit || 12, 50));
  const requestedPage = Math.max(1, Math.floor(params.page || 1));

  const query: Record<string, unknown> = {};
  if (params.search && params.search.trim()) {
    const safePattern = escapeRegex(params.search.trim());
    query.$or = [
      { name: { $regex: safePattern, $options: "i" } },
      { email: { $regex: safePattern, $options: "i" } },
    ];
  }

  const totalCount = await User.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * limit;

  const userDocs = await User.find(query)
    .select("name email role createdAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const userIds = userDocs.map((u) => u._id);
  const orderCountsRaw =
    userIds.length > 0
      ? await Order.aggregate<{ _id: typeof userIds[number]; count: number }>([
          { $match: { user: { $in: userIds } } },
          { $group: { _id: "$user", count: { $sum: 1 } } },
        ])
      : [];

  const orderCountMap = new Map<string, number>();
  for (const row of orderCountsRaw) {
    orderCountMap.set(row._id.toString(), row.count);
  }

  return {
    users: userDocs.map((doc) => ({
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      role: doc.role,
      createdAt: new Date(doc.createdAt).toISOString(),
      orderCount: orderCountMap.get(doc._id.toString()) || 0,
    })),
    totalCount,
    totalPages: totalCount === 0 ? 0 : totalPages,
    currentPage,
  };
}
