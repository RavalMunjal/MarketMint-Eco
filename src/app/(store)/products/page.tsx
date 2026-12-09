import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { getCachedStorefrontProducts } from "@/lib/services/product.service";
import { formatCatalogLabel } from "@/lib/shipping";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductSortBar } from "@/components/store/ProductSortBar";

export const metadata: Metadata = {
  title: "Products",
};

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

function buildPageUrl(
  params: Record<string, string | undefined>,
  targetPage: number
): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key !== "page" && value) {
      qs.set(key, value);
    }
  }
  qs.set("page", String(targetPage));
  return `/products?${qs.toString()}`;
}

async function ProductsCatalog({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const minPrice =
    params.minPrice !== undefined && params.minPrice !== ""
      ? Number(params.minPrice)
      : undefined;
  const maxPrice =
    params.maxPrice !== undefined && params.maxPrice !== ""
      ? Number(params.maxPrice)
      : undefined;

  const result = await getCachedStorefrontProducts({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice,
    maxPrice,
    sort: params.sort || "newest",
    page,
    limit: 12,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Storefront Catalog
        </p>
        <h1 className="text-2xl font-bold text-[#183C32] sm:text-3xl">
          {params.category ? formatCatalogLabel(params.category) : "All Products"}
          {params.subCategory ? ` — ${formatCatalogLabel(params.subCategory)}` : ""}
        </h1>
      </div>

      <Suspense fallback={null}>
        <ProductSortBar totalCount={result.totalCount} />
      </Suspense>

      {result.products.length === 0 ? (
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-12 text-center">
          <PackageSearch className="mx-auto h-10 w-10 text-[#183C32]/50" />
          <h2 className="mt-3 text-lg font-semibold text-[#202824]">
            No matching products found
          </h2>
          <p className="mt-1 text-sm text-[#525e58]">
            Try clearing your active filters or adjusting your search query.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-lg bg-[#183C32] px-4 py-2 text-sm font-medium text-white hover:bg-[#112b24]"
          >
            Clear All Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {result.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-center gap-2 pt-4"
            >
              {result.currentPage > 1 && (
                <Link
                  href={buildPageUrl(params, result.currentPage - 1)}
                  className="rounded-lg border border-[#E2E5DF] bg-white px-3.5 py-2 text-sm font-medium text-[#202824] hover:border-[#183C32]"
                >
                  Previous
                </Link>
              )}

              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <Link
                    key={pageNum}
                    href={buildPageUrl(params, pageNum)}
                    className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                      pageNum === result.currentPage
                        ? "border-[#183C32] bg-[#183C32] text-white"
                        : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
                    }`}
                  >
                    {pageNum}
                  </Link>
                )
              )}

              {result.currentPage < result.totalPages && (
                <Link
                  href={buildPageUrl(params, result.currentPage + 1)}
                  className="rounded-lg border border-[#E2E5DF] bg-white px-3.5 py-2 text-sm font-medium text-[#202824] hover:border-[#183C32]"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-xl border border-[#E2E5DF] bg-white"
            />
          ))}
        </div>
      }
    >
      <ProductsCatalog searchParams={searchParams} />
    </Suspense>
  );
}
