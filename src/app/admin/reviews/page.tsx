import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminReviews } from "@/lib/services/review.service";
import { AdminReviewDeleteButton } from "@/components/admin/AdminReviewDeleteButton";

export const metadata: Metadata = {
  title: "Admin Reviews",
};

interface AdminReviewsPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function AdminReviewsPage({
  searchParams,
}: AdminReviewsPageProps) {
  const { isAdmin } = await requireAdmin("/admin/reviews");
  if (!isAdmin) return null;

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const result = await getAdminReviews({ page, limit: 12 });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Moderation
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">
          Customer Reviews
        </h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E2E5DF] bg-white">
        {result.reviews.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#525e58]">
            No customer reviews submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E5DF] bg-[#F6F4EE] text-xs uppercase text-[#525e58]">
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Comment</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5DF]">
                {result.reviews.map((review) => (
                  <tr key={review.id}>
                    <td className="px-4 py-3 font-semibold text-[#183C32]">
                      <Link
                        href={`/products/${review.productId}`}
                        className="hover:underline"
                      >
                        {review.productName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#202824]">
                      {review.userName}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#202824]">
                        <Star className="h-3.5 w-3.5 fill-[#C17C48] text-[#C17C48]" />
                        {review.rating}/5
                      </span>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-[#525e58]">
                      {review.comment}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525e58]">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <AdminReviewDeleteButton reviewId={review.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Link
                key={pageNum}
                href={`/admin/reviews?page=${pageNum}`}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  pageNum === result.currentPage
                    ? "border-[#183C32] bg-[#183C32] text-white"
                    : "border-[#E2E5DF] bg-white text-[#202824]"
                }`}
              >
                {pageNum}
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
