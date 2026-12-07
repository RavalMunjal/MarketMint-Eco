"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import { clearLocalSessionStores } from "@/lib/stores/cart-actions";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    clearLocalSessionStores();
    await signOut({ callbackUrl: "/login" });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#183C32] text-white">
      <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
        <div>
          <p className="text-base font-extrabold tracking-tight">
            Market<span className="text-[#C17C48]">Mint</span>
          </p>
          <p className="text-[11px] uppercase tracking-wider text-[#DCE5DB]">
            Admin Console
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin sidebar"
          className="rounded-md p-1 text-white/80 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Admin Sidebar">
        {ADMIN_LINKS.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-white text-[#183C32]"
                  : "text-[#DCE5DB] hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/15">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#DCE5DB] hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            View Storefront
          </Link>
        </div>
      </nav>

      <div className="border-t border-white/15 p-4">
        <div className="mb-3">
          <p className="truncate text-sm font-semibold text-white">{adminName}</p>
          <p className="truncate text-xs text-[#DCE5DB]/80">{adminEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F4EE]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#E2E5DF] bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="rounded-lg border border-[#E2E5DF] p-2 text-[#183C32] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#183C32]">
              MarketMint Operations
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#525e58] sm:inline">
              Signed in as <strong className="text-[#202824]">{adminName}</strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-1.5 text-xs font-semibold text-[#202824] hover:border-[#183C32] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
