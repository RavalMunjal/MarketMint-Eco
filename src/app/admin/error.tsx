"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#E2E5DF] bg-white p-10 text-center space-y-4">
      <AlertCircle className="mx-auto h-10 w-10 text-[#B42318]" />
      <h2 className="text-lg font-bold text-[#183C32]">
        Admin page encountered an error
      </h2>
      <p className="text-sm text-[#525e58]">
        We could not load this admin view right now.
      </p>
      <Button type="button" variant="primary" onClick={() => reset()}>
        Retry
      </Button>
    </div>
  );
}
