"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-xl border border-[#E2E5DF] bg-white p-8 text-center space-y-4">
        <AlertCircle className="mx-auto h-10 w-10 text-[#B42318]" />
        <h2 className="text-lg font-bold text-[#183C32]">
          Could not load your account page
        </h2>
        <p className="text-sm text-[#525e58]">
          Please retry or refresh the page.
        </p>
        <Button type="button" variant="primary" onClick={() => reset()}>
          Retry
        </Button>
      </div>
    </div>
  );
}
