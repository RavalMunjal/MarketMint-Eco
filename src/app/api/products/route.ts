import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getApiAdmin } from "@/lib/auth-helpers";
import { parseJsonBody, parsePositiveNumberParam } from "@/lib/api-helpers";
import { formatZodErrors } from "@/lib/validations/common";
import { productSchema } from "@/lib/validations/product.validation";
import {
  createProduct,
  getProductsByIds,
  queryProducts,
} from "@/lib/services/product.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const idsParam = searchParams.get("ids");
    if (idsParam !== null) {
      const ids = idsParam
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
      const products = await getProductsByIds(ids);
      return NextResponse.json({ products }, { status: 200 });
    }

    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");

    if (
      minPriceParam &&
      Number.isNaN(Number(minPriceParam))
    ) {
      return NextResponse.json(
        { error: "Invalid minPrice query parameter." },
        { status: 400 }
      );
    }

    if (
      maxPriceParam &&
      Number.isNaN(Number(maxPriceParam))
    ) {
      return NextResponse.json(
        { error: "Invalid maxPrice query parameter." },
        { status: 400 }
      );
    }

    const result = await queryProducts({
      search: searchParams.get("search") || undefined,
      category: searchParams.get("category") || undefined,
      subCategory: searchParams.get("subCategory") || undefined,
      brand: searchParams.get("brand") || undefined,
      minPrice: parsePositiveNumberParam(minPriceParam),
      maxPrice: parsePositiveNumberParam(maxPriceParam),
      sort: searchParams.get("sort") || undefined,
      page: pageParam ? Math.max(1, Number(pageParam) || 1) : 1,
      limit: limitParam ? Math.max(1, Number(limitParam) || 12) : 12,
      activeFilter: "active",
    });

    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status !== 200) {
      return NextResponse.json(
        { error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = productSchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          fieldErrors: formatZodErrors(validation.error),
        },
        { status: 400 }
      );
    }

    const product = await createProduct(validation.data);

    revalidateTag("products", "max");
    revalidateTag("categories", "max");
    revalidateTag("home", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");

    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
