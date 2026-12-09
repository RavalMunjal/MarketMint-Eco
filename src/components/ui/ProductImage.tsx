"use client";

import { useState } from "react";
import { Package } from "lucide-react";

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  className = "h-full w-full object-cover",
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src?.trim();
  const hasError = !trimmedSrc || failedSrc === trimmedSrc;

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#DCE5DB]/40 text-[#183C32]/60 ${className}`}
        aria-label={alt}
      >
        <Package className="h-8 w-8" />
        <span className="mt-1 text-xs font-medium">No image</span>
      </div>
    );
  }

  return (
    // Standard img tag ensures arbitrary external URLs from product.json work cleanly with an onError fallback
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={trimmedSrc}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(trimmedSrc)}
    />
  );
}
