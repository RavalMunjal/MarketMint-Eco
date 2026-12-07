"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductDTO } from "@/types";

const RECENTLY_VIEWED_KEY = "marketmint-recently-viewed";

export function RecentlyViewedProducts({
  currentProductId,
}: {
  currentProductId: string;
}) {
  const [products, setProducts] = useState<ProductDTO[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadRecent() {
      try {
        const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
        const ids: string[] = raw ? JSON.parse(raw) : [];
        const otherIds = ids.filter((id) => id !== currentProductId).slice(0, 4);

        if (otherIds.length === 0) {
          return;
        }

        const res = await fetch(
          `/api/products?ids=${encodeURIComponent(otherIds.join(","))}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { products?: ProductDTO[] };
        if (!cancelled && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      } catch {
        // Ignore storage or fetch errors
      }
    }

    loadRecent();

    return () => {
      cancelled = true;
    };
  }, [currentProductId]);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-[#E2E5DF] pt-10">
      <h2 className="text-xl font-bold text-[#183C32]">Recently Viewed</h2>
      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
