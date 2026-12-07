"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { toggleWishlistWithSync } from "@/lib/stores/cart-actions";
import { formatINR } from "@/lib/shipping";
import { ProductImage } from "@/components/ui/ProductImage";
import { Badge } from "@/components/ui/Badge";
import type { ProductDTO } from "@/types";

export function WishlistClient({
  initialProducts,
}: {
  initialProducts: ProductDTO[];
}) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const storeIds = useWishlistStore((s) => s.productIds);
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;

    const idsToLoad = storeIds;
    if (idsToLoad.length === 0) {
      return;
    }

    let cancelled = false;
    async function refreshWishlistProducts() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?ids=${encodeURIComponent(idsToLoad.join(","))}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { products?: ProductDTO[] };
        if (!cancelled && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    refreshWishlistProducts();

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, storeIds]);

  const visibleProducts = hasHydrated
    ? products.filter((p) => storeIds.includes(p.id))
    : products;

  async function handleRemove(productId: string) {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    await toggleWishlistWithSync(productId, true);
  }

  if (loading && visibleProducts.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-64 animate-pulse rounded-xl border border-[#E2E5DF] bg-white"
          />
        ))}
      </div>
    );
  }

  if (visibleProducts.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E5DF] bg-white p-12 text-center">
        <Heart className="mx-auto h-11 w-11 text-[#183C32]/50" />
        <h2 className="mt-4 text-xl font-bold text-[#183C32]">
          Your wishlist is empty
        </h2>
        <p className="mt-1.5 text-sm text-[#525e58]">
          Save products you like while browsing to quickly find them later.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-lg bg-[#183C32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#112b24]"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {visibleProducts.map((product) => (
        <div
          key={product.id}
          className="flex flex-col overflow-hidden rounded-xl border border-[#E2E5DF] bg-white"
        >
          <Link
            href={`/products/${product.id}`}
            className="aspect-[4/3] bg-[#F6F4EE] overflow-hidden"
          >
            <ProductImage
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </Link>

          <div className="flex flex-1 flex-col p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase text-[#6b7570]">
                {product.brand}
              </span>
              {product.stock <= 0 ? (
                <Badge variant="danger">Out of Stock</Badge>
              ) : product.stock <= 5 ? (
                <Badge variant="warning">Low Stock</Badge>
              ) : (
                <Badge variant="success">In Stock</Badge>
              )}
            </div>

            <Link
              href={`/products/${product.id}`}
              className="line-clamp-2 text-base font-semibold text-[#202824] hover:text-[#183C32]"
            >
              {product.name}
            </Link>

            <p className="text-lg font-bold text-[#183C32]">
              {formatINR(product.price)}
            </p>

            <div className="mt-auto flex items-center gap-2 pt-3">
              <Link
                href={`/products/${product.id}`}
                className="flex-1 rounded-lg bg-[#183C32] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#112b24]"
              >
                View Details
              </Link>
              <button
                type="button"
                onClick={() => handleRemove(product.id)}
                aria-label={`Remove ${product.name} from wishlist`}
                className="rounded-lg border border-[#f3c6c2] p-2 text-[#B42318] hover:bg-[#fdeceb] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
