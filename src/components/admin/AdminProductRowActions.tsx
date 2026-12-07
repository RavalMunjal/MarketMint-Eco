"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  reactivateProductAction,
} from "@/actions/product.actions";

interface AdminProductRowActionsProps {
  productId: string;
  productName: string;
  isActive: boolean;
}

export function AdminProductRowActions({
  productId,
  productName,
  isActive,
}: AdminProductRowActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Remove "${productName}"? If it is linked to existing orders, it will be deactivated safely instead of deleted.`
    );
    if (!confirmed) return;

    setBusy(true);
    const result = await deleteProductAction(productId);
    setBusy(false);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.refresh();
  }

  async function handleReactivate() {
    setBusy(true);
    const result = await reactivateProductAction(productId);
    setBusy(false);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.refresh();
  }

  return (
    <div className="inline-flex items-center gap-2">
      {isActive ? (
        <button
          type="button"
          disabled={busy}
          onClick={handleDelete}
          className="inline-flex items-center gap-1 rounded-md border border-[#f3c6c2] px-2.5 py-1 text-xs font-medium text-[#B42318] hover:bg-[#fdeceb] disabled:opacity-50 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={handleReactivate}
          className="inline-flex items-center gap-1 rounded-md border border-[#b9cbb7] bg-[#DCE5DB]/60 px-2.5 py-1 text-xs font-medium text-[#183C32] hover:bg-[#DCE5DB] disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reactivate
        </button>
      )}
    </div>
  );
}
