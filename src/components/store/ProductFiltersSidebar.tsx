"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { formatCatalogLabel } from "@/lib/shipping";
import type { FilterOptionsResult } from "@/lib/services/product.service";

interface ProductFiltersSidebarProps {
  options: FilterOptionsResult;
}

export function ProductFiltersSidebar({ options }: ProductFiltersSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const activeSubCategory = searchParams.get("subCategory") || "";
  const activeBrand = searchParams.get("brand") || "";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";

  const [minPrice, setMinPrice] = useState(urlMinPrice);
  const [maxPrice, setMaxPrice] = useState(urlMaxPrice);

  const matchedCategoryKey = activeCategory
    ? Object.keys(options.subCategoriesByCategory).find(
        (key) => key.toLowerCase() === activeCategory.toLowerCase()
      )
    : undefined;

  const subCategories = activeCategory
    ? matchedCategoryKey
      ? options.subCategoriesByCategory[matchedCategoryKey] || []
      : []
    : Array.from(
        new Set(Object.values(options.subCategoriesByCategory).flat())
      ).sort();

  function updateQuery(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }

    // Always reset page to 1 whenever filters change
    next.delete("page");
    const queryString = next.toString();
    router.push(queryString ? `/products?${queryString}` : "/products");
  }

  function handlePriceApply() {
    updateQuery({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function handleClearAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  const hasFilters = Boolean(
    activeCategory ||
      activeSubCategory ||
      activeBrand ||
      urlMinPrice ||
      urlMaxPrice ||
      searchParams.get("search")
  );

  return (
    <aside className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-6">
      <div className="flex items-center justify-between border-b border-[#E2E5DF] pb-3">
        <h2 className="text-base font-bold text-[#183C32]">Filters</h2>
        {hasFilters && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#C17C48] hover:text-[#183C32] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b7570]">
          Category
        </h3>
        {options.categories.length === 0 ? (
          <p className="text-xs text-[#6b7570]">No categories yet</p>
        ) : (
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => updateQuery({ category: null, subCategory: null })}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left text-sm cursor-pointer ${
                !activeCategory
                  ? "bg-[#DCE5DB]/70 font-semibold text-[#183C32]"
                  : "text-[#202824] hover:bg-[#F6F4EE]"
              }`}
            >
              All Categories
            </button>
            {options.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => updateQuery({ category: cat, subCategory: null })}
                className={`block w-full rounded-md px-2.5 py-1.5 text-left text-sm cursor-pointer ${
                  activeCategory.toLowerCase() === cat.toLowerCase()
                    ? "bg-[#DCE5DB]/70 font-semibold text-[#183C32]"
                    : "text-[#202824] hover:bg-[#F6F4EE]"
                }`}
              >
                {formatCatalogLabel(cat)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Subcategory Filter */}
      {subCategories.length > 0 && (
        <div className="space-y-2 border-t border-[#E2E5DF] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b7570]">
            Subcategory
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => updateQuery({ subCategory: null })}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left text-sm cursor-pointer ${
                !activeSubCategory
                  ? "bg-[#DCE5DB]/70 font-semibold text-[#183C32]"
                  : "text-[#202824] hover:bg-[#F6F4EE]"
              }`}
            >
              All Subcategories
            </button>
            {subCategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => updateQuery({ subCategory: sub })}
                className={`block w-full rounded-md px-2.5 py-1.5 text-left text-sm cursor-pointer ${
                  activeSubCategory.toLowerCase() === sub.toLowerCase()
                    ? "bg-[#DCE5DB]/70 font-semibold text-[#183C32]"
                    : "text-[#202824] hover:bg-[#F6F4EE]"
                }`}
              >
                {formatCatalogLabel(sub)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Brand Filter */}
      {options.brands.length > 0 && (
        <div className="space-y-2 border-t border-[#E2E5DF] pt-4">
          <label
            htmlFor="brand-filter"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6b7570]"
          >
            Brand
          </label>
          <select
            id="brand-filter"
            value={activeBrand}
            onChange={(e) => updateQuery({ brand: e.target.value || null })}
            className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-sm text-[#202824] focus:border-[#183C32] focus:outline-none"
          >
            <option value="">All Brands</option>
            {options.brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Range */}
      <div className="space-y-2.5 border-t border-[#E2E5DF] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b7570]">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-2.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-2.5 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handlePriceApply}
          className="w-full rounded-lg bg-[#183C32] px-3 py-2 text-xs font-semibold text-white hover:bg-[#112b24] cursor-pointer"
        >
          Apply Price Filter
        </button>
      </div>
    </aside>
  );
}
