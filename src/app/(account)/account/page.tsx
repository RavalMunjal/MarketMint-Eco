import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { ProfileForm } from "@/components/forms/ProfileForm";

export const metadata: Metadata = {
  title: "My Profile",
};

async function AccountContent() {
  const user = await requireUser("/account");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Account Settings
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183C32]">My Profile</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <ProfileForm
            initialName={user.name}
            email={user.email}
            role={user.role}
          />
        </div>

        <div className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-3 h-fit">
          <h2 className="text-base font-bold text-[#183C32]">Quick Links</h2>
          <Link
            href="/orders"
            className="block rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-4 py-2.5 text-sm font-medium text-[#202824] hover:border-[#183C32]"
          >
            View My Orders
          </Link>
          <Link
            href="/wishlist"
            className="block rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-4 py-2.5 text-sm font-medium text-[#202824] hover:border-[#183C32]"
          >
            Saved Wishlist
          </Link>
          <Link
            href="/cart"
            className="block rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-4 py-2.5 text-sm font-medium text-[#202824] hover:border-[#183C32]"
          >
            Shopping Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="h-64 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
