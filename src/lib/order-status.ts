import type { OrderStatus, UserRole } from "@/types";

export const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const RETURN_WINDOW_DAYS = 7;

export interface StatusTransitionRule {
  nextStatus: OrderStatus;
  allowedRoles: UserRole[];
  label: string;
  requiresReason: boolean;
  requiresDeliveredWindow?: boolean;
}

export const ORDER_TRANSITIONS: Record<OrderStatus, StatusTransitionRule[]> = {
  PENDING: [
    {
      nextStatus: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      label: "Confirm Order",
      requiresReason: false,
    },
    {
      nextStatus: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
    },
    {
      nextStatus: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
    },
  ],
  CONFIRMED: [
    {
      nextStatus: "SHIPPED",
      allowedRoles: ["ADMIN"],
      label: "Mark Shipped",
      requiresReason: false,
    },
    {
      nextStatus: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
    },
    {
      nextStatus: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
    },
  ],
  SHIPPED: [
    {
      nextStatus: "DELIVERED",
      allowedRoles: ["ADMIN"],
      label: "Mark Delivered",
      requiresReason: false,
    },
  ],
  DELIVERED: [
    {
      nextStatus: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      label: "Request Return",
      requiresReason: true,
      requiresDeliveredWindow: true,
    },
  ],
  RETURN_REQUESTED: [
    {
      nextStatus: "RETURNED",
      allowedRoles: ["ADMIN"],
      label: "Approve Return",
      requiresReason: true,
    },
    {
      nextStatus: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Return",
      requiresReason: true,
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isTerminalStatus(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

export function isWithinReturnWindow(
  deliveredAt: Date | string | null | undefined,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) {
    return false;
  }

  const deliveredDate =
    typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;
  if (Number.isNaN(deliveredDate.getTime())) {
    return false;
  }

  const diffMs = now.getTime() - deliveredDate.getTime();
  const maxWindowMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxWindowMs;
}

export function getAllowedNextActions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): StatusTransitionRule[] {
  if (isTerminalStatus(currentStatus)) {
    return [];
  }

  const rules = ORDER_TRANSITIONS[currentStatus] || [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) {
      return false;
    }
    if (rule.requiresDeliveredWindow) {
      return isWithinReturnWindow(deliveredAt, now);
    }
    return true;
  });
}

export function canTransitionOrder(params: {
  currentStatus: OrderStatus;
  nextStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: Date | string | null;
  reason?: string;
  now?: Date;
}): { allowed: boolean; error?: string; rule?: StatusTransitionRule } {
  const { currentStatus, nextStatus, role, deliveredAt, reason, now } = params;

  if (isTerminalStatus(currentStatus)) {
    return {
      allowed: false,
      error: `Orders in ${formatOrderStatus(currentStatus)} status cannot be changed.`,
    };
  }

  const rules = ORDER_TRANSITIONS[currentStatus] || [];
  const matchingRule = rules.find((rule) => rule.nextStatus === nextStatus);

  if (!matchingRule) {
    return {
      allowed: false,
      error: `Transition from ${formatOrderStatus(currentStatus)} to ${formatOrderStatus(nextStatus)} is not allowed.`,
    };
  }

  if (!matchingRule.allowedRoles.includes(role)) {
    return {
      allowed: false,
      error: "You do not have permission to perform this order action.",
    };
  }

  if (
    matchingRule.requiresDeliveredWindow &&
    !isWithinReturnWindow(deliveredAt, now)
  ) {
    return {
      allowed: false,
      error: `Return requests are only allowed within ${RETURN_WINDOW_DAYS} days of delivery.`,
    };
  }

  if (matchingRule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      allowed: false,
      error: "Please enter a clear reason (at least 3 characters).",
    };
  }

  return { allowed: true, rule: matchingRule };
}

export function formatOrderStatus(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    REJECTED: "Rejected",
    RETURN_REQUESTED: "Return Requested",
    RETURNED: "Returned",
    RETURN_REJECTED: "Return Rejected",
  };
  return labels[status] || status;
}

export function getOrderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "DELIVERED":
      return "bg-[#DCE5DB] text-[#183C32] border-[#b9cbb7]";
    case "CONFIRMED":
    case "SHIPPED":
      return "bg-[#e7efe9] text-[#183C32] border-[#c8dacd]";
    case "PENDING":
    case "RETURN_REQUESTED":
      return "bg-[#f8eadf] text-[#8f5428] border-[#e8cbb4]";
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return "bg-[#fdeceb] text-[#B42318] border-[#f3c6c2]";
    case "RETURNED":
      return "bg-[#eef0ee] text-[#3f4a44] border-[#d5dbd6]";
    default:
      return "bg-[#eef0ee] text-[#202824] border-[#E2E5DF]";
  }
}
