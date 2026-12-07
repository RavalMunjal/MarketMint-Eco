import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "@/lib/validations/common";
import { getProductById } from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const product = await getProductById(id, false);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const reviews = await getProductReviews(id);
    return NextResponse.json({ reviews }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}
