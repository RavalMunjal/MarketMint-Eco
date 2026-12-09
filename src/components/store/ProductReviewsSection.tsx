import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  canUserReviewProduct,
  getProductReviews,
} from "@/lib/services/review.service";
import { ReviewSectionClient } from "@/components/store/ReviewSectionClient";

export async function ProductReviewsSection({
  productId,
}: {
  productId: string;
}) {
  await connection();

  const [reviews, currentUser] = await Promise.all([
    getProductReviews(productId),
    getCurrentUser(),
  ]);

  const canWrite = currentUser
    ? await canUserReviewProduct(currentUser.id, productId)
    : false;

  return (
    <ReviewSectionClient
      productId={productId}
      reviews={reviews}
      currentUserId={currentUser?.id || null}
      canWriteReview={canWrite}
    />
  );
}
