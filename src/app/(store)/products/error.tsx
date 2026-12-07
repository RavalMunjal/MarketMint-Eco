"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#E2E5DF] bg-white p-10 text-center space-y-4">
      <AlertCircle className="mx-auto h-10 w-10 text-[#B42318]" />
      <h2 className="text-lg font-bold text-[#183C32]">
        Unable to load products
      </h2>
      <p className="text-sm text-[#525e58]">
        Something went wrong while fetching product data. Please try again.
      </p>
      <Button type="button" variant="primary" onClick={() => reset()}>
        Try Again
      </Button>
    </div>
  );
}
