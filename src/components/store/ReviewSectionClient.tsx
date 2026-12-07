"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit2, ShieldCheck, Star, Trash2 } from "lucide-react";
import {
  addReviewAction,
  deleteReviewAction,
  editReviewAction,
} from "@/actions/review.actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ReviewDTO } from "@/types";

interface ReviewSectionClientProps {
  productId: string;
  reviews: ReviewDTO[];
  currentUserId: string | null;
  canWriteReview: boolean;
}

export function ReviewSectionClient({
  productId,
  reviews,
  currentUserId,
  canWriteReview,
}: ReviewSectionClientProps) {
  const router = useRouter();
  const existingUserReview = currentUserId
    ? reviews.find((r) => r.userId === currentUserId) || null
    : null;

  const [isEditing, setIsEditing] = useState(false);
  const [rating, setRating] = useState<number>(existingUserReview?.rating || 5);
  const [comment, setComment] = useState<string>(
    existingUserReview?.comment || ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const result = existingUserReview
      ? await editReviewAction(existingUserReview.id, {
          productId,
          rating,
          comment,
        })
      : await addReviewAction({
          productId,
          rating,
          comment,
        });

    setSubmitting(false);

    if (!result.success) {
      setFeedback({ type: "error", text: result.message });
      return;
    }

    setFeedback({ type: "success", text: result.message });
    setIsEditing(false);
    router.refresh();
  }

  async function handleDelete(reviewId: string) {
    if (!window.confirm("Are you sure you want to delete your review?")) {
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const result = await deleteReviewAction(reviewId);
    setSubmitting(false);

    if (!result.success) {
      setFeedback({ type: "error", text: result.message });
      return;
    }

    setRating(5);
    setComment("");
    setIsEditing(false);
    setFeedback({ type: "success", text: result.message });
    router.refresh();
  }

  const showForm =
    Boolean(currentUserId) &&
    ((canWriteReview && !existingUserReview) || isEditing);

  return (
    <section className="border-t border-[#E2E5DF] pt-10 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#183C32]">
            Verified Customer Reviews
          </h2>
          <p className="text-sm text-[#525e58]">
            Reviews can only be submitted by customers whose order has been
            delivered.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-lg border p-3 text-sm ${
            feedback.type === "error"
              ? "border-[#f3c6c2] bg-[#fdeceb] text-[#B42318]"
              : "border-[#b9cbb7] bg-[#DCE5DB] text-[#183C32]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Eligibility / Login Notice */}
      {!currentUserId && (
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-4 text-sm text-[#525e58]">
          Purchased this item?{" "}
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
            className="font-semibold text-[#183C32] underline underline-offset-4"
          >
            Sign in
          </Link>{" "}
          to check your review eligibility.
        </div>
      )}

      {currentUserId && !canWriteReview && !existingUserReview && (
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-4 text-sm text-[#525e58]">
          You can review this product once an order containing it reaches{" "}
          <span className="font-semibold text-[#183C32]">Delivered</span>{" "}
          status.
        </div>
      )}

      {/* Add or Edit Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-4"
        >
          <h3 className="text-base font-semibold text-[#183C32]">
            {existingUserReview ? "Edit Your Review" : "Write a Review"}
          </h3>

          <div className="space-y-1.5">
            <label
              htmlFor="review-rating"
              className="block text-sm font-medium text-[#202824]"
            >
              Rating
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-sm text-[#202824]"
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Good</option>
              <option value={3}>3 Stars — Average</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-comment"
              className="block text-sm font-medium text-[#202824]"
            >
              Your Review
            </label>
            <textarea
              id="review-comment"
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you liked or disliked about this product..."
              className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3.5 py-2.5 text-sm text-[#202824] focus:border-[#183C32] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting
                ? "Saving..."
                : existingUserReview
                  ? "Update Review"
                  : "Submit Review"}
            </Button>
            {isEditing && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}

      {/* Review List */}
      {reviews.length === 0 ? (
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#202824]">
            No reviews yet for this product.
          </p>
          <p className="mt-1 text-xs text-[#525e58]">
            Verified buyers will be able to leave feedback after delivery.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isOwner = currentUserId === review.userId;

            return (
              <article
                key={review.id}
                className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#202824]">
                      {review.userName}
                    </span>
                    <Badge variant="success">
                      <ShieldCheck className="h-3 w-3" />
                      Verified Purchase
                    </Badge>
                  </div>

                  <span className="text-xs text-[#6b7570]">
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating
                          ? "fill-[#C17C48] text-[#C17C48]"
                          : "text-[#E2E5DF]"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-[#202824]">
                  {review.comment}
                </p>

                {isOwner && (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRating(review.rating);
                        setComment(review.comment);
                        setIsEditing(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2E5DF] px-2.5 py-1 text-xs font-medium text-[#183C32] hover:bg-[#F6F4EE] cursor-pointer"
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDelete(review.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#f3c6c2] px-2.5 py-1 text-xs font-medium text-[#B42318] hover:bg-[#fdeceb] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
