"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function PrintOrderButton() {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="no-print"
      onClick={() => window.print()}
    >
      <Printer className="h-4 w-4" />
      Print Order Summary
    </Button>
  );
}
