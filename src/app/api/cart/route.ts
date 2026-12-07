import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/api-helpers";
import { cartSyncSchema } from "@/lib/validations/cart.validation";
import { formatZodErrors } from "@/lib/validations/common";
import {
  getUserCart,
  mergeGuestCartWithUserCart,
  saveUserCart,
} from "@/lib/services/cart.service";

export async function GET() {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const items = await getUserCart(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load cart." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = cartSyncSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid cart items.",
          fieldErrors: formatZodErrors(validation.error),
        },
        { status: 400 }
      );
    }

    const mode = request.nextUrl.searchParams.get("mode");
    const items =
      mode === "merge"
        ? await mergeGuestCartWithUserCart(user.id, validation.data.items)
        : await saveUserCart(user.id, validation.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update cart." },
      { status: 500 }
    );
  }
}
