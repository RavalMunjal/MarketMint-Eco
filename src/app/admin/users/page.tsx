import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminUsersList } from "@/lib/services/stats.service";

export const metadata: Metadata = {
  title: "Admin Users",
};

interface AdminUsersPageProps {
  searchParams: Promise<{ search?: string; page?: string }>;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const { isAdmin } = await requireAdmin("/admin/users");
  if (!isAdmin) return null;

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const result = await getAdminUsersList({
    search: params.search,
    page,
    limit: 12,
  });

  function buildPageHref(targetPage: number) {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    qs.set("page", String(targetPage));
    return `/admin/users?${qs.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Directory (Read-Only)
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">Users</h1>
      </div>

      <form
        method="GET"
        action="/admin/users"
        className="flex flex-col gap-3 rounded-xl border border-[#E2E5DF] bg-white p-4 sm:flex-row"
      >
        <input
          type="search"
          name="search"
          defaultValue={params.search || ""}
          placeholder="Search users by name or email..."
          className="flex-1 rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3.5 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-[#183C32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#112b24] cursor-pointer"
          >
            Search
          </button>
          <Link
            href="/admin/users"
            className="rounded-lg border border-[#E2E5DF] px-3 py-2 text-sm font-medium text-[#202824]"
          >
            Clear
          </Link>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-[#E2E5DF] bg-white">
        {result.users.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#525e58]">
            No registered users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E5DF] bg-[#F6F4EE] text-xs uppercase text-[#525e58]">
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Joined Date</th>
                  <th className="px-4 py-3 font-semibold">Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5DF]">
                {result.users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-4 py-3 font-semibold text-[#202824]">
                      {user.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525e58]">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-xs font-semibold ${
                          user.role === "ADMIN"
                            ? "border-[#183C32] bg-[#183C32] text-white"
                            : "border-[#E2E5DF] bg-[#F6F4EE] text-[#202824]"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525e58]">
                      {new Date(user.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#183C32]">
                      {user.orderCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Link
                key={pageNum}
                href={buildPageHref(pageNum)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  pageNum === result.currentPage
                    ? "border-[#183C32] bg-[#183C32] text-white"
                    : "border-[#E2E5DF] bg-white text-[#202824]"
                }`}
              >
                {pageNum}
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
