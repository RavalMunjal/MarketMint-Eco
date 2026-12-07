import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth-helpers";
import { isValidObjectId } from "@/lib/validations/common";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import Order from "@/models/Order";
import { connectToDatabase } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid order ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const rawOrder = await Order.findById(id).select("user").lean();
    if (!rawOrder) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (user.role !== "ADMIN" && rawOrder.user.toString() !== user.id) {
      return NextResponse.json(
        { error: "You do not have permission to view this order." },
        { status: 403 }
      );
    }

    const order = await getOrderByIdForActor(id, user);
    return NextResponse.json({ order }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch order." },
      { status: 500 }
    );
  }
}
