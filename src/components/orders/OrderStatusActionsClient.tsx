"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { updateOrderStatusAction } from "@/actions/order.actions";
import {
  getAllowedNextActions,
  type StatusTransitionRule,
} from "@/lib/order-status";
import { Button } from "@/components/ui/Button";
import type { OrderStatus, UserRole } from "@/types";

interface OrderStatusActionsClientProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt: string | null;
  actorRole: UserRole;
}

export function OrderStatusActionsClient({
  orderId,
  currentStatus,
  deliveredAt,
  actorRole,
}: OrderStatusActionsClientProps) {
  const router = useRouter();
  const allowedActions = getAllowedNextActions(
    currentStatus,
    actorRole,
    deliveredAt
  );

  const [selectedRule, setSelectedRule] = useState<StatusTransitionRule | null>(
    null
  );
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (allowedActions.length === 0) {
    return null;
  }

  async function executeTransition(rule: StatusTransitionRule, reasonText: string) {
    setSubmitting(true);
    setError("");

    const result = await updateOrderStatusAction({
      orderId,
      nextStatus: rule.nextStatus,
      reason: reasonText,
    });

    setSubmitting(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setSelectedRule(null);
    setReason("");
    router.refresh();
  }

  function handleActionClick(rule: StatusTransitionRule) {
    setError("");
    if (!rule.requiresReason) {
      if (window.confirm(`Confirm: ${rule.label}?`)) {
        executeTransition(rule, `${rule.label} by ${actorRole.toLowerCase()}`);
      }
      return;
    }

    setSelectedRule(rule);
    setReason("");
  }

  function getButtonVariant(nextStatus: OrderStatus) {
    if (
      nextStatus === "CANCELLED" ||
      nextStatus === "REJECTED" ||
      nextStatus === "RETURN_REJECTED"
    ) {
      return "danger" as const;
    }
    if (nextStatus === "RETURN_REQUESTED" || nextStatus === "RETURNED") {
      return "secondary" as const;
    }
    return "primary" as const;
  }

  return (
    <div className="no-print space-y-4">
      <div className="flex flex-wrap gap-2.5">
        {allowedActions.map((rule) => (
          <Button
            key={rule.nextStatus}
            type="button"
            variant={getButtonVariant(rule.nextStatus)}
            disabled={submitting}
            onClick={() => handleActionClick(rule)}
          >
            {rule.label}
          </Button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-[#f3c6c2] bg-[#fdeceb] p-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {selectedRule && (
        <div className="rounded-xl border border-[#E2E5DF] bg-[#F6F4EE] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#183C32]">
            Confirm: {selectedRule.label}
          </h3>
          <div className="space-y-1.5">
            <label
              htmlFor="status-reason"
              className="block text-xs font-medium text-[#202824]"
            >
              Reason (required)
            </label>
            <textarea
              id="status-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for this action..."
              className="w-full rounded-lg border border-[#E2E5DF] bg-white px-3 py-2 text-sm text-[#202824]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={getButtonVariant(selectedRule.nextStatus)}
              disabled={submitting || reason.trim().length < 3}
              onClick={() => executeTransition(selectedRule, reason.trim())}
            >
              {submitting ? "Updating..." : `Confirm ${selectedRule.label}`}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setSelectedRule(null)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
