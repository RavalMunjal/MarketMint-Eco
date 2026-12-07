import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "neutral" | "success" | "warning" | "danger" | "forest";
  className?: string;
}

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    neutral: "bg-[#F6F4EE] text-[#202824] border-[#E2E5DF]",
    success: "bg-[#DCE5DB] text-[#183C32] border-[#b9cbb7]",
    warning: "bg-[#f8eadf] text-[#8f5428] border-[#e8cbb4]",
    danger: "bg-[#fdeceb] text-[#B42318] border-[#f3c6c2]",
    forest: "bg-[#183C32] text-white border-[#183C32]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
