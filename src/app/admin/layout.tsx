import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { AdminShell } from "@/components/admin/AdminShell";

async function AdminLayoutGuard({ children }: { children: ReactNode }) {
  const { user, isAdmin } = await requireAdmin("/admin");

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EE] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E5DF] bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fdeceb] text-[#B42318]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#183C32]">Access Denied</h1>
          <p className="text-sm text-[#525e58]">
            Your account ({user.email}) does not have administrator permissions
            to access the MarketMint Admin Panel.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell adminName={user.name} adminEmail={user.email}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F6F4EE]">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-white border border-[#E2E5DF]" />
        </div>
      }
    >
      <AdminLayoutGuard>{children}</AdminLayoutGuard>
    </Suspense>
  );
}
