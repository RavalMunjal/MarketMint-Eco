import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import {
  getActiveProductIdsForStaticParams,
  getCachedProductById,
} from "@/lib/services/product.service";
import { isValidObjectId } from "@/lib/validations/common";
import { formatCatalogLabel } from "@/lib/shipping";
import { BackButton } from "@/components/store/BackButton";
import { ProductGallery } from "@/components/store/ProductGallery";
import { ProductPurchaseBox } from "@/components/store/ProductPurchaseBox";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { RelatedProductsSection } from "@/components/store/RelatedProductsSection";
import { RecentlyViewedProducts } from "@/components/store/RecentlyViewedProducts";

export const metadata: Metadata = {
  title: "Product Details",
};

export async function generateStaticParams() {
  const ids = await getActiveProductIdsForStaticParams();
  if (ids.length === 0) {
    return [{ id: "__placeholder__" }];
  }
  return ids.map((id) => ({ id }));
}

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

async function ProductDetailsContent({ params }: ProductDetailPageProps) {
  const { id } = await params;

  if (id === "__placeholder__" || !isValidObjectId(id)) {
    notFound();
  }

  const product = await getCachedProductById(id);
  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-sm text-[#525e58]"
        >
          <Link href="/" className="hover:text-[#183C32]">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/products" className="hover:text-[#183C32]">
            Products
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link
            href={`/categories/${encodeURIComponent(product.category)}`}
            className="hover:text-[#183C32]"
          >
            {formatCatalogLabel(product.category)}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-semibold text-[#183C32]">{product.name}</span>
        </nav>

        <BackButton />
      </div>

      {/* Main Product Details Card */}
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#E2E5DF] bg-white p-5 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
              <span>{product.brand}</span>
              <span>•</span>
              <span>{formatCatalogLabel(product.category)}</span>
              {product.subCategory && (
                <>
                  <span>•</span>
                  <span>{formatCatalogLabel(product.subCategory)}</span>
                </>
              )}
            </div>

            <h1 className="mt-2 text-2xl font-bold text-[#183C32] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-2 flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1 font-semibold text-[#202824]">
                <Star className="h-4 w-4 fill-[#C17C48] text-[#C17C48]" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-[#6b7570]">
                ({product.numReviews}{" "}
                {product.numReviews === 1 ? "review" : "reviews"})
              </span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#525e58]">
            {product.description}
          </p>

          <ProductPurchaseBox product={product} />
        </div>
      </div>

      {/* Verified Reviews inside Suspense */}
      <Suspense
        fallback={
          <div className="h-44 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        }
      >
        <ProductReviewsSection productId={product.id} />
      </Suspense>

      {/* Related Products inside Suspense */}
      <Suspense
        fallback={
          <div className="h-56 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        }
      >
        <RelatedProductsSection
          productId={product.id}
          category={product.category}
        />
      </Suspense>

      <RecentlyViewedProducts currentProductId={product.id} />
    </div>
  );
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-2xl border border-[#E2E5DF] bg-white" />
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
