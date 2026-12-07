import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(request: NextRequest) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { searchParams } = request.nextUrl;

    if (user.role === "ADMIN" && searchParams.get("scope") === "all") {
      const result = await getAdminOrders({
        status: searchParams.get("status") || "ALL",
        search: searchParams.get("search") || undefined,
        page: Number(searchParams.get("page")) || 1,
        limit: Number(searchParams.get("limit")) || 12,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const filterGroup = searchParams.get("filter") || "all";
    const orders = await getUserOrders(user.id, filterGroup);
    return NextResponse.json({ orders }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}
