import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  getCachedFilterOptions,
  queryProducts,
} from "@/lib/services/product.service";
import { formatINR } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";
import { AdminProductRowActions } from "@/components/admin/AdminProductRowActions";

export const metadata: Metadata = {
  title: "Admin Products",
};

interface AdminProductsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const { isAdmin } = await requireAdmin("/admin/products");
  if (!isAdmin) return null;

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const activeFilter =
    params.status === "active" || params.status === "inactive"
      ? params.status
      : "all";

  const [result, filterOptions] = await Promise.all([
    queryProducts({
      search: params.search,
      category: params.category,
      activeFilter,
      page,
      limit: 12,
    }),
    getCachedFilterOptions(),
  ]);

  function buildPageHref(targetPage: number) {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.category) qs.set("category", params.category);
    if (params.status) qs.set("status", params.status);
    qs.set("page", String(targetPage));
    return `/admin/products?${qs.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
            Catalog Management
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">Products</h1>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-[#183C32] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
        >
          + Add Product
        </Link>
      </div>

      {/* Filters Form */}
      <form
        method="GET"
        action="/admin/products"
        className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E5DF] bg-white p-4 sm:grid-cols-4"
      >
        <input
          type="search"
          name="search"
          defaultValue={params.search || ""}
          placeholder="Search name or brand..."
          className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-sm"
        />

        <select
          name="category"
          defaultValue={params.category || ""}
          className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {filterOptions.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          name="status"
          defaultValue={activeFilter}
          className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-[#183C32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#112b24] cursor-pointer"
          >
            Apply
          </button>
          <Link
            href="/admin/products"
            className="rounded-lg border border-[#E2E5DF] px-3 py-2 text-sm font-medium text-[#202824]"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E5DF] bg-white">
        {result.products.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#202824]">
              No products found matching your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E5DF] bg-[#F6F4EE] text-xs uppercase text-[#525e58]">
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Brand</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5DF]">
                {result.products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-[#F6F4EE]">
                          <ProductImage
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="max-w-[200px] truncate font-semibold text-[#183C32]">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525e58]">
                      {product.category}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525e58]">
                      {product.brand}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#202824]">
                      {formatINR(product.price)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {product.stock}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525e58]">
                      {product.rating.toFixed(1)} ({product.numReviews})
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-xs font-semibold ${
                          product.isActive
                            ? "border-[#b9cbb7] bg-[#DCE5DB] text-[#183C32]"
                            : "border-[#f3c6c2] bg-[#fdeceb] text-[#B42318]"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="rounded-md border border-[#E2E5DF] px-2.5 py-1 text-xs font-medium text-[#183C32] hover:bg-[#F6F4EE]"
                        >
                          Edit
                        </Link>
                        <AdminProductRowActions
                          productId={product.id}
                          productName={product.name}
                          isActive={product.isActive}
                        />
                      </div>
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
