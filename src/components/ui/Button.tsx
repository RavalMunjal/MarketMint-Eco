import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[#183C32] text-white hover:bg-[#112b24] border border-[#183C32] disabled:opacity-50",
    secondary:
      "bg-[#C17C48] text-white hover:bg-[#a66535] border border-[#C17C48] disabled:opacity-50",
    outline:
      "bg-white text-[#202824] border border-[#E2E5DF] hover:border-[#183C32] hover:bg-[#F6F4EE] disabled:opacity-50",
    danger:
      "bg-[#B42318] text-white hover:bg-[#931c13] border border-[#B42318] disabled:opacity-50",
    ghost:
      "bg-transparent text-[#202824] border border-transparent hover:bg-[#DCE5DB]/60 disabled:opacity-50",
  };

  const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors cursor-pointer disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
