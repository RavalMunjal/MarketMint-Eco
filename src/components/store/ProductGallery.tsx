"use client";

import { useState } from "react";
import { ProductImage } from "@/components/ui/ProductImage";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [""];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeIndex = selectedIndex < safeImages.length ? selectedIndex : 0;

  return (
    <div className="space-y-3">
      <div className="aspect-square overflow-hidden rounded-xl border border-[#E2E5DF] bg-[#F6F4EE]">
        <ProductImage
          src={safeImages[activeIndex]}
          alt={productName}
          className="h-full w-full object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {safeImages.map((img, index) => (
            <button
              key={`${img}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`View image ${index + 1}`}
              className={`aspect-square overflow-hidden rounded-lg border bg-[#F6F4EE] cursor-pointer ${
                activeIndex === index
                  ? "border-[#183C32] ring-2 ring-[#183C32]/20"
                  : "border-[#E2E5DF] hover:border-[#183C32]/50"
              }`}
            >
              <ProductImage
                src={img}
                alt={`${productName} thumbnail ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
