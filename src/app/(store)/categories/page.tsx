import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FolderOpen } from "lucide-react";
import { getCachedCategories } from "@/lib/services/product.service";
import { formatCatalogLabel } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";

export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  const categories = await getCachedCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Store Directory
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183C32]">
          Browse Categories
        </h1>
        <p className="mt-1 text-sm text-[#525e58]">
          Explore all active product categories and subcategories in MarketMint.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-[#E2E5DF] bg-white p-12 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-[#183C32]/50" />
          <h2 className="mt-3 text-lg font-semibold text-[#202824]">
            No categories available
          </h2>
          <p className="mt-1 text-sm text-[#525e58]">
            Categories will appear here once active products are present in
            MongoDB.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.name}
              className="flex flex-col overflow-hidden rounded-xl border border-[#E2E5DF] bg-white"
            >
              <Link
                href={`/categories/${encodeURIComponent(category.name)}`}
                className="flex items-center gap-4 border-b border-[#E2E5DF] p-5 hover:bg-[#F6F4EE]/60"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F6F4EE]">
                  <ProductImage
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg font-bold text-[#183C32]">
                    {formatCatalogLabel(category.name)}
                  </h2>
                  <p className="text-xs font-medium text-[#525e58]">
                    {category.count}{" "}
                    {category.count === 1 ? "product" : "products"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#183C32]" />
              </Link>

              <div className="p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#6b7570]">
                  Subcategories
                </p>
                <div className="flex flex-wrap gap-2">
                  {category.subCategories.map((sub) => (
                    <Link
                      key={sub.name}
                      href={`/categories/${encodeURIComponent(category.name)}/${encodeURIComponent(sub.name)}`}
                      className="rounded-md border border-[#E2E5DF] bg-[#F6F4EE] px-2.5 py-1 text-xs font-medium text-[#202824] hover:border-[#183C32] hover:text-[#183C32]"
                    >
                      {formatCatalogLabel(sub.name)} ({sub.count})
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
