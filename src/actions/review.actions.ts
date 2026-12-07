"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getApiUser } from "@/lib/auth-helpers";
import { formatZodErrors, isValidObjectId } from "@/lib/validations/common";
import {
  reviewSchema,
  type ReviewInput,
} from "@/lib/validations/review.validation";
import {
  createUserReview,
  deleteReviewByActor,
  updateUserReview,
} from "@/lib/services/review.service";
import type { ActionResult } from "@/types";

function revalidateReviewPaths(productId?: string) {
  updateTag("products");
  updateTag("home");
  if (productId) {
    updateTag(`product-${productId}`);
    revalidatePath(`/products/${productId}`);
  }
  revalidatePath("/products");
  revalidatePath("/admin/reviews");
}

export async function addReviewAction(
  input: ReviewInput
): Promise<ActionResult> {
  try {
    const user = await getApiUser();
    if (!user) {
      return { success: false, message: "Please sign in to write a review." };
    }

    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the review errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const result = await createUserReview({
      user,
      productId: parsed.data.productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidateReviewPaths(parsed.data.productId);
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to submit review." };
  }
}

export async function editReviewAction(
  reviewId: string,
  input: ReviewInput
): Promise<ActionResult> {
  try {
    const user = await getApiUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    if (!isValidObjectId(reviewId)) {
      return { success: false, message: "Invalid review ID." };
    }

    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the review errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const result = await updateUserReview({
      user,
      reviewId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidateReviewPaths(result.productId);
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to update review." };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  try {
    const user = await getApiUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    if (!isValidObjectId(reviewId)) {
      return { success: false, message: "Invalid review ID." };
    }

    const result = await deleteReviewByActor({ actor: user, reviewId });
    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidateReviewPaths(result.productId);
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
