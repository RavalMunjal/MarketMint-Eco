"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/actions/review.actions";

export function AdminReviewDeleteButton({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (
      !window.confirm(
        "Delete this review permanently? The product rating will be recalculated."
      )
    ) {
      return;
    }

    setBusy(true);
    const result = await deleteReviewAction(reviewId);
    setBusy(false);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleDelete}
      className="inline-flex items-center gap-1 rounded-md border border-[#f3c6c2] px-2.5 py-1 text-xs font-medium text-[#B42318] hover:bg-[#fdeceb] disabled:opacity-50 cursor-pointer"
    >
      <Trash2 className="h-3.5 w-3.5" />
      Delete
    </button>
  );
}
