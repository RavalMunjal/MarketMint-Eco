"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export function ProductSortBar({ totalCount }: { totalCount: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sort") || "newest";
  const [searchInput, setSearchInput] = useState(currentSearch);

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateParams({ search: searchInput.trim() || null });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#E2E5DF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <form
        onSubmit={handleSearch}
        className="flex flex-1 items-center gap-2"
        role="search"
      >
        <div className="relative flex-1">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name, brand, or category..."
            aria-label="Search products"
            className="w-full rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] py-2 pl-3.5 pr-9 text-sm text-[#202824] focus:border-[#183C32] focus:bg-white focus:outline-none"
          />
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7570]" />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#183C32] px-4 py-2 text-sm font-medium text-white hover:bg-[#112b24] cursor-pointer"
        >
          Search
        </button>
      </form>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="text-xs font-medium text-[#6b7570]">
          {totalCount} {totalCount === 1 ? "product" : "products"}
        </span>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs font-medium text-[#525e58]">
            Sort:
          </label>
          <select
            id="sort-select"
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-sm text-[#202824] focus:border-[#183C32] focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>
    </div>
  );
}
