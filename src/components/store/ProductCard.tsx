"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Check, Heart, ShoppingBag, Star } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { formatCatalogLabel, formatINR } from "@/lib/shipping";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import {
  addCartItemWithSync,
  toggleWishlistWithSync,
} from "@/lib/stores/cart-actions";
import type { ProductDTO } from "@/types";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const isSaved = wishlistHydrated && productIds.includes(product.id);

  const [justAdded, setJustAdded] = useState(false);

  const hasVariants = product.variants.length > 0;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  async function handleToggleWishlist() {
    await toggleWishlistWithSync(product.id, isAuthenticated);
  }

  async function handleQuickAdd() {
    if (isOutOfStock || hasVariants) {
      return;
    }

    await addCartItemWithSync(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "",
        variant: "",
        quantity: 1,
        stock: product.stock,
      },
      isAuthenticated,
      product.stock
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E5DF] bg-white transition-colors hover:border-[#183C32]/40">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F6F4EE]">
        <Link
          href={`/products/${product.id}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E5DF] bg-white/95 text-[#202824] transition-colors hover:border-[#C17C48]"
        >
          <Heart
            className={`h-4 w-4 ${
              isSaved ? "fill-[#C17C48] text-[#C17C48]" : "text-[#202824]"
            }`}
          />
        </button>

        <div className="absolute left-3 top-3">
          {isOutOfStock ? (
            <Badge variant="danger">Out of Stock</Badge>
          ) : isLowStock ? (
            <Badge variant="warning">Low Stock ({product.stock})</Badge>
          ) : (
            <Badge variant="success">In Stock</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6b7570]">
          <span className="truncate font-medium uppercase tracking-wide">
            {product.brand}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-[#202824]">
            <Star className="h-3.5 w-3.5 fill-[#C17C48] text-[#C17C48]" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-[#6b7570]">({product.numReviews})</span>
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="mt-1.5 line-clamp-2 text-base font-semibold text-[#202824] hover:text-[#183C32]"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-[#6b7570]">
          {formatCatalogLabel(product.category)}
          {product.subCategory
            ? ` • ${formatCatalogLabel(product.subCategory)}`
            : ""}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-lg font-bold text-[#183C32]">
            {formatINR(product.price)}
          </span>

          {hasVariants || isOutOfStock ? (
            <Link
              href={`/products/${product.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-3 py-2 text-xs font-semibold text-[#183C32] transition-colors hover:border-[#183C32] hover:bg-[#DCE5DB]/60"
            >
              View Product
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#183C32] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#112b24] cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add to Cart
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
