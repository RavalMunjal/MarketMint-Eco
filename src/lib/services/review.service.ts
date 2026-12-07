import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { isValidObjectId } from "@/lib/validations/common";
import type { AuthenticatedUser } from "@/lib/auth-helpers";
import type { ReviewDTO } from "@/types";

export async function getProductReviews(
  productId: string
): Promise<ReviewDTO[]> {
  if (!isValidObjectId(productId) || !process.env.MONGODB_URI) {
    return [];
  }

  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const populatedUser = doc.user as unknown as {
      _id?: { toString(): string };
      name?: string;
    };

    return {
      id: doc._id.toString(),
      productId: doc.product.toString(),
      userId: populatedUser?._id?.toString() || doc.user.toString(),
      userName: populatedUser?.name || "Verified Buyer",
      rating: doc.rating,
      comment: doc.comment,
      verifiedPurchase: true,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  });
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  if (!isValidObjectId(userId) || !isValidObjectId(productId)) {
    return false;
  }

  await connectToDatabase();

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  return Boolean(deliveredOrder);
}

export async function recalculateProductRating(
  productId: string
): Promise<{ rating: number; numReviews: number }> {
  const summary = await Review.aggregate<{
    avgRating: number;
    count: number;
  }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating =
    summary.length > 0 ? Math.round(summary[0].avgRating * 10) / 10 : 0;
  const numReviews = summary.length > 0 ? summary[0].count : 0;

  await Product.updateOne(
    { _id: productId },
    { $set: { rating, numReviews } }
  );

  return { rating, numReviews };
}

export async function createUserReview(params: {
  user: AuthenticatedUser;
  productId: string;
  rating: number;
  comment: string;
}): Promise<{ ok: boolean; message: string; status: number }> {
  const { user, productId, rating, comment } = params;

  if (!isValidObjectId(productId)) {
    return { ok: false, message: "Invalid product ID.", status: 400 };
  }

  await connectToDatabase();

  const productExists = await Product.exists({ _id: productId, isActive: true });
  if (!productExists) {
    return { ok: false, message: "Product not found.", status: 404 };
  }

  const eligible = await canUserReviewProduct(user.id, productId);
  if (!eligible) {
    return {
      ok: false,
      message:
        "You can review this product only after an order containing it is delivered.",
      status: 403,
    };
  }

  const existing = await Review.findOne({ product: productId, user: user.id });
  if (existing) {
    return {
      ok: false,
      message: "You have already reviewed this product. You can edit your review instead.",
      status: 409,
    };
  }

  await Review.create({
    product: new mongoose.Types.ObjectId(productId),
    user: new mongoose.Types.ObjectId(user.id),
    rating,
    comment: comment.trim(),
  });

  await recalculateProductRating(productId);
  return { ok: true, message: "Review submitted successfully.", status: 201 };
}

export async function updateUserReview(params: {
  user: AuthenticatedUser;
  reviewId: string;
  rating: number;
  comment: string;
}): Promise<{
  ok: boolean;
  message: string;
  status: number;
  productId?: string;
}> {
  const { user, reviewId, rating, comment } = params;

  if (!isValidObjectId(reviewId)) {
    return { ok: false, message: "Invalid review ID.", status: 400 };
  }

  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { ok: false, message: "Review not found.", status: 404 };
  }

  if (review.user.toString() !== user.id) {
    return {
      ok: false,
      message: "You can only edit your own reviews.",
      status: 403,
    };
  }

  review.rating = rating;
  review.comment = comment.trim();
  await review.save();

  const productId = review.product.toString();
  await recalculateProductRating(productId);

  return {
    ok: true,
    message: "Review updated successfully.",
    status: 200,
    productId,
  };
}

export async function deleteReviewByActor(params: {
  actor: AuthenticatedUser;
  reviewId: string;
}): Promise<{
  ok: boolean;
  message: string;
  status: number;
  productId?: string;
}> {
  const { actor, reviewId } = params;

  if (!isValidObjectId(reviewId)) {
    return { ok: false, message: "Invalid review ID.", status: 400 };
  }

  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    return { ok: false, message: "Review not found.", status: 404 };
  }

  if (actor.role !== "ADMIN" && review.user.toString() !== actor.id) {
    return {
      ok: false,
      message: "You do not have permission to delete this review.",
      status: 403,
    };
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return {
    ok: true,
    message: "Review deleted successfully.",
    status: 200,
    productId,
  };
}

export async function getAdminReviews(params: {
  page?: number;
  limit?: number;
}): Promise<{
  reviews: ReviewDTO[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}> {
  await connectToDatabase();

  const limit = Math.max(1, Math.min(params.limit || 12, 50));
  const requestedPage = Math.max(1, Math.floor(params.page || 1));

  const totalCount = await Review.countDocuments();
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * limit;

  const docs = await Review.find()
    .populate("product", "name")
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const reviews: ReviewDTO[] = docs.map((doc) => {
    const productObj = doc.product as unknown as {
      _id?: { toString(): string };
      name?: string;
    };
    const userObj = doc.user as unknown as {
      _id?: { toString(): string };
      name?: string;
    };

    return {
      id: doc._id.toString(),
      productId: productObj?._id?.toString() || doc.product.toString(),
      productName: productObj?.name || "Deleted Product",
      userId: userObj?._id?.toString() || doc.user.toString(),
      userName: userObj?.name || "Customer",
      rating: doc.rating,
      comment: doc.comment,
      verifiedPurchase: true,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  });

  return {
    reviews,
    totalCount,
    totalPages: totalCount === 0 ? 0 : totalPages,
    currentPage,
  };
}
