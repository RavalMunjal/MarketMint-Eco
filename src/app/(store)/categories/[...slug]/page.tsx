import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  getCachedCategories,
  getCachedStorefrontProducts,
} from "@/lib/services/product.service";
import { formatCatalogLabel } from "@/lib/shipping";
import { ProductCard } from "@/components/store/ProductCard";

export const metadata: Metadata = {
  title: "Category Products",
};

interface CategorySlugPageProps {
  params: Promise<{ slug: string[] }>;
}

async function CategoryProductsContent({ params }: CategorySlugPageProps) {
  const { slug } = await params;

  if (!slug || slug.length === 0 || slug.length > 2) {
    notFound();
  }

  const requestedCategory = decodeURIComponent(slug[0]);
  const requestedSubCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const categories = await getCachedCategories();
  const matchedCategory = categories.find(
    (c) => c.name.toLowerCase() === requestedCategory.toLowerCase()
  );

  if (!matchedCategory) {
    notFound();
  }

  let matchedSubCategory: string | undefined;
  if (requestedSubCategory) {
    const foundSub = matchedCategory.subCategories.find(
      (s) => s.name.toLowerCase() === requestedSubCategory.toLowerCase()
    );
    if (!foundSub) {
      notFound();
    }
    matchedSubCategory = foundSub.name;
  }

  const result = await getCachedStorefrontProducts({
    category: matchedCategory.name,
    subCategory: matchedSubCategory,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-[#525e58]"
      >
        <Link href="/" className="hover:text-[#183C32]">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/categories" className="hover:text-[#183C32]">
          Categories
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link
          href={`/categories/${encodeURIComponent(matchedCategory.name)}`}
          className={
            matchedSubCategory
              ? "hover:text-[#183C32]"
              : "font-semibold text-[#183C32]"
          }
        >
          {formatCatalogLabel(matchedCategory.name)}
        </Link>
        {matchedSubCategory && (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="font-semibold text-[#183C32]">
              {formatCatalogLabel(matchedSubCategory)}
            </span>
          </>
        )}
      </nav>

      <div className="flex flex-col gap-3 border-b border-[#E2E5DF] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#183C32]">
            {matchedSubCategory
              ? `${formatCatalogLabel(matchedCategory.name)} / ${formatCatalogLabel(matchedSubCategory)}`
              : formatCatalogLabel(matchedCategory.name)}
          </h1>
          <p className="mt-1 text-sm text-[#525e58]">
            Showing {result.totalCount}{" "}
            {result.totalCount === 1 ? "product" : "products"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {matchedCategory.subCategories.map((sub) => (
            <Link
              key={sub.name}
              href={`/categories/${encodeURIComponent(matchedCategory.name)}/${encodeURIComponent(sub.name)}`}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                matchedSubCategory === sub.name
                  ? "border-[#183C32] bg-[#183C32] text-white"
                  : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
              }`}
            >
              {formatCatalogLabel(sub.name)} ({sub.count})
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {result.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default function CategorySlugPage({ params }: CategorySlugPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <CategoryProductsContent params={params} />
    </Suspense>
  );
}
