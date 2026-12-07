"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/shipping";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import {
  addCartItemWithSync,
  toggleWishlistWithSync,
} from "@/lib/stores/cart-actions";
import type { ProductDTO } from "@/types";

interface ProductPurchaseBoxProps {
  product: ProductDTO;
}

const RECENTLY_VIEWED_KEY = "marketmint-recently-viewed";

export function ProductPurchaseBox({ product }: ProductPurchaseBoxProps) {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const isWishlisted = wishlistHydrated && wishlistIds.includes(product.id);

  const hasVariants = product.variants.length > 0;
  const [selectedVariant, setSelectedVariant] = useState<string>(
    hasVariants && product.variants.length === 1 ? product.variants[0].name : ""
  );
  const [quantity, setQuantity] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Record recently viewed product ID in localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      const parsed: string[] = raw ? JSON.parse(raw) : [];
      const updated = [
        product.id,
        ...parsed.filter((id) => id !== product.id),
      ].slice(0, 6);
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  }, [product.id]);

  const activeVariantObj = hasVariants
    ? product.variants.find((v) => v.name === selectedVariant)
    : undefined;

  const displayPrice =
    activeVariantObj && typeof activeVariantObj.price === "number"
      ? activeVariantObj.price
      : product.price;

  const availableStock =
    activeVariantObj && typeof activeVariantObj.stock === "number"
      ? Math.min(activeVariantObj.stock, product.stock)
      : product.stock;

  const isOutOfStock = availableStock <= 0;
  const isLowStock = availableStock > 0 && availableStock <= 5;

  function handleSelectVariant(variantName: string) {
    setSelectedVariant(variantName);
    setErrorMessage("");
    setQuantity(1);
  }

  function handleDecrease() {
    setQuantity((prev) => Math.max(1, prev - 1));
  }

  function handleIncrease() {
    setQuantity((prev) => Math.min(Math.max(1, availableStock), prev + 1));
  }

  async function handleAddToCart() {
    if (isOutOfStock) {
      setErrorMessage("This item is currently out of stock.");
      return;
    }

    if (hasVariants && !selectedVariant) {
      setErrorMessage("Please select a variant before adding to cart.");
      return;
    }

    setErrorMessage("");
    await addCartItemWithSync(
      {
        productId: product.id,
        name: product.name,
        price: displayPrice,
        image: product.images[0] || "",
        variant: selectedVariant,
        quantity,
        stock: availableStock,
      },
      isAuthenticated,
      product.stock
    );

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  }

  async function handleWishlistToggle() {
    await toggleWishlistWithSync(product.id, isAuthenticated);
  }

  return (
    <div className="space-y-5">
      {/* Price & Stock */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#E2E5DF] py-4">
        <div>
          <p className="text-3xl font-bold text-[#183C32]">
            {formatINR(displayPrice)}
          </p>
          <p className="mt-0.5 text-xs text-[#525e58]">
            Cash on Delivery available • Free shipping on orders ₹1,499+
          </p>
        </div>

        {isOutOfStock ? (
          <Badge variant="danger">Out of Stock</Badge>
        ) : isLowStock ? (
          <Badge variant="warning">Low Stock ({availableStock} left)</Badge>
        ) : (
          <Badge variant="success">In Stock ({availableStock} available)</Badge>
        )}
      </div>

      {/* Variant Selector */}
      {hasVariants && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#202824]">
            Select Option{" "}
            {selectedVariant && (
              <span className="font-normal text-[#525e58]">
                — {selectedVariant}
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => {
              const variantStock =
                typeof variant.stock === "number"
                  ? Math.min(variant.stock, product.stock)
                  : product.stock;
              const disabled = variantStock <= 0;
              const isSelected = selectedVariant === variant.name;

              return (
                <button
                  key={variant.name}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectVariant(variant.name)}
                  className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                    isSelected
                      ? "border-[#183C32] bg-[#183C32] text-white"
                      : "border-[#E2E5DF] bg-white text-[#202824] hover:border-[#183C32]"
                  }`}
                >
                  {variant.name}
                  {typeof variant.price === "number" &&
                    variant.price !== product.price &&
                    ` (${formatINR(variant.price)})`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold text-[#202824]">Quantity</span>
        <div className="inline-flex items-center rounded-lg border border-[#E2E5DF] bg-white">
          <button
            type="button"
            onClick={handleDecrease}
            disabled={isOutOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="p-2.5 text-[#202824] hover:bg-[#F6F4EE] disabled:opacity-40 cursor-pointer"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-semibold text-[#202824]">
            {isOutOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            onClick={handleIncrease}
            disabled={isOutOfStock || quantity >= availableStock}
            aria-label="Increase quantity"
            className="p-2.5 text-[#202824] hover:bg-[#F6F4EE] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm font-medium text-[#B42318]">
          {errorMessage}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="flex-1"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={handleWishlistToggle}
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? "fill-[#C17C48] text-[#C17C48]" : ""
            }`}
          />
          {isWishlisted ? "Saved" : "Save"}
        </Button>
      </div>
    </div>
  );
}
