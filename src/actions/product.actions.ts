"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getApiAdmin } from "@/lib/auth-helpers";
import { formatZodErrors, isValidObjectId } from "@/lib/validations/common";
import {
  productSchema,
  type ProductFormInput,
} from "@/lib/validations/product.validation";
import {
  createProduct,
  deleteOrDeactivateProduct,
  reactivateProductById,
  updateProductById,
} from "@/lib/services/product.service";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateCatalogPaths(productId?: string) {
  updateTag("products");
  updateTag("categories");
  updateTag("home");
  if (productId) {
    updateTag(`product-${productId}`);
    revalidatePath(`/products/${productId}`);
  }
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status !== 200) {
      return { success: false, message: adminCheck.error };
    }

    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the product form errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const created = await createProduct(parsed.data);
    revalidateCatalogPaths(created.id);

    return {
      success: true,
      message: "Product created successfully.",
      data: created,
    };
  } catch {
    return {
      success: false,
      message: "Failed to create product. Please try again.",
    };
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status !== 200) {
      return { success: false, message: adminCheck.error };
    }

    if (!isValidObjectId(productId)) {
      return { success: false, message: "Invalid product ID." };
    }

    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the product form errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const updated = await updateProductById(productId, parsed.data);
    if (!updated) {
      return { success: false, message: "Product not found." };
    }

    revalidateCatalogPaths(productId);

    return {
      success: true,
      message: "Product updated successfully.",
      data: updated,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update product. Please try again.",
    };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult<{ mode: "deleted" | "deactivated" }>> {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status !== 200) {
      return { success: false, message: adminCheck.error };
    }

    if (!isValidObjectId(productId)) {
      return { success: false, message: "Invalid product ID." };
    }

    const result = await deleteOrDeactivateProduct(productId);
    if (!result.found || result.mode === "none") {
      return { success: false, message: "Product not found." };
    }

    revalidateCatalogPaths(productId);

    const message =
      result.mode === "deactivated"
        ? "Product is linked to existing orders, so it was deactivated instead of permanently deleted."
        : "Product deleted permanently.";

    return {
      success: true,
      message,
      data: { mode: result.mode },
    };
  } catch {
    return {
      success: false,
      message: "Failed to remove product.",
    };
  }
}

export async function reactivateProductAction(
  productId: string
): Promise<ActionResult> {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status !== 200) {
      return { success: false, message: adminCheck.error };
    }

    if (!isValidObjectId(productId)) {
      return { success: false, message: "Invalid product ID." };
    }

    const ok = await reactivateProductById(productId);
    if (!ok) {
      return { success: false, message: "Product not found." };
    }

    revalidateCatalogPaths(productId);

    return {
      success: true,
      message: "Product reactivated successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to reactivate product.",
    };
  }
}
