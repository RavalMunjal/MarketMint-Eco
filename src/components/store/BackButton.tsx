"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton({ fallbackHref = "/products" }: { fallbackHref?: string }) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5DF] bg-white px-3 py-1.5 text-sm font-medium text-[#202824] hover:border-[#183C32] cursor-pointer"
    >
      <ArrowLeft className="h-4 w-4" />
      Back
    </button>
  );
}
