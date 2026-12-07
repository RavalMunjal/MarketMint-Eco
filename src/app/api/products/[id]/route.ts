import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getApiAdmin } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/api-helpers";
import { formatZodErrors, isValidObjectId } from "@/lib/validations/common";
import { productSchema } from "@/lib/validations/product.validation";
import {
  deleteOrDeactivateProduct,
  getProductById,
  updateProductById,
} from "@/lib/services/product.service";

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

    return NextResponse.json({ product }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch product." },
      { status: 500 }
    );
  }
}

async function handleProductUpdate(request: NextRequest, id: string, partial: boolean) {
  const adminCheck = await getApiAdmin();
  if (adminCheck.status !== 200) {
    return NextResponse.json(
      { error: adminCheck.error },
      { status: adminCheck.status }
    );
  }

  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const parsedBody = await parseJsonBody(request);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }

  const schema = partial ? productSchema.partial() : productSchema;
  const validation = schema.safeParse(parsedBody.data);

  if (!validation.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: formatZodErrors(validation.error),
      },
      { status: 400 }
    );
  }

  const updated = await updateProductById(id, validation.data);
  if (!updated) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  revalidateTag("products", "max");
  revalidateTag(`product-${id}`, "max");
  revalidateTag("categories", "max");
  revalidateTag("home", "max");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/categories");

  return NextResponse.json({ product: updated }, { status: 200 });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    return await handleProductUpdate(request, id, false);
  } catch {
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    return await handleProductUpdate(request, id, true);
  } catch {
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status !== 200) {
      return NextResponse.json(
        { error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const result = await deleteOrDeactivateProduct(id);
    if (!result.found) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
    revalidateTag("categories", "max");
    revalidateTag("home", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    if (result.mode === "deleted") {
      return new NextResponse(null, { status: 204 });
    }

    return NextResponse.json(
      {
        message: "Product is referenced by existing orders and has been deactivated.",
        mode: result.mode,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
