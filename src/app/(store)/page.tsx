import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  Package,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { getCachedHomeCatalog } from "@/lib/services/product.service";
import { formatCatalogLabel } from "@/lib/shipping";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductImage } from "@/components/ui/ProductImage";

export default async function HomePage() {
  const { categories, featuredProducts, newArrivals } =
    await getCachedHomeCatalog();

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Editorial Hero Section */}
      <section className="border-b border-[#E2E5DF] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-block rounded-md border border-[#DCE5DB] bg-[#F6F4EE] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#183C32]">
              MarketMint Curated Storefront
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#183C32] sm:text-5xl lg:text-6xl">
              Better finds.
              <span className="block text-[#C17C48]">Better living.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#525e58] sm:text-lg">
              Discover thoughtful everyday essentials across categories with
              honest stock availability, verified buyer reviews, and
              hassle-free Cash on Delivery across India.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-[#183C32] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#112b24]"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-6 py-3 text-sm font-semibold text-[#202824] transition-colors hover:border-[#183C32]"
              >
                Explore Categories
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E2E5DF] bg-[#F6F4EE] p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
                Why shop with MarketMint
              </p>
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#DCE5DB] p-2 text-[#183C32]">
                    <Banknote className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#202824]">
                      Cash on Delivery
                    </h2>
                    <p className="text-xs text-[#525e58]">
                      Pay directly when your order arrives at your doorstep.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#DCE5DB] p-2 text-[#183C32]">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#202824]">
                      Free Shipping Above ₹1,499
                    </h2>
                    <p className="text-xs text-[#525e58]">
                      Flat ₹79 delivery fee on smaller orders across India.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#DCE5DB] p-2 text-[#183C32]">
                    <RotateCcw className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#202824]">
                      7-Day Return Requests
                    </h2>
                    <p className="text-xs text-[#525e58]">
                      Request returns within 7 days of delivery from your orders
                      page.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
              Browse Departments
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#183C32] sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#183C32] hover:text-[#C17C48]"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#E2E5DF] bg-white p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-[#183C32]/50" />
            <h3 className="mt-3 text-base font-semibold text-[#202824]">
              No categories available yet
            </h3>
            <p className="mt-1 text-sm text-[#525e58]">
              Categories will appear automatically once products are added to
              the catalog.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/categories/${encodeURIComponent(category.name)}`}
                className="group flex items-center gap-4 rounded-xl border border-[#E2E5DF] bg-white p-4 transition-colors hover:border-[#183C32]"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F6F4EE]">
                  <ProductImage
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold text-[#183C32] group-hover:text-[#C17C48]">
                    {formatCatalogLabel(category.name)}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#525e58]">
                    {category.count}{" "}
                    {category.count === 1 ? "product" : "products"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6b7570] group-hover:text-[#183C32]" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. Featured Products Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
              Selected Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#183C32] sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/products?sort=rating"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#183C32] hover:text-[#C17C48]"
          >
            Explore featured
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#E2E5DF] bg-white p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-[#183C32]/50" />
            <h3 className="mt-3 text-base font-semibold text-[#202824]">
              Featured catalog is empty
            </h3>
            <p className="mt-1 text-sm text-[#525e58]">
              Seed products from <code className="font-mono">product.json</code>{" "}
              or create products from the admin panel.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. New Arrivals Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
              Freshly Added
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#183C32] sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#183C32] hover:text-[#C17C48]"
          >
            See all arrivals
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {newArrivals.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#E2E5DF] bg-white p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-[#183C32]/50" />
            <h3 className="mt-3 text-base font-semibold text-[#202824]">
              No new arrivals yet
            </h3>
            <p className="mt-1 text-sm text-[#525e58]">
              Active products added to MarketMint will appear here newest
              first.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Shopping Benefits Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E2E5DF] bg-white p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Banknote className="h-6 w-6 text-[#183C32]" />
              <h3 className="text-base font-semibold text-[#202824]">
                Cash on Delivery
              </h3>
              <p className="text-sm text-[#525e58]">
                Every order supports simple Cash on Delivery at checkout.
              </p>
            </div>
            <div className="space-y-2">
              <Truck className="h-6 w-6 text-[#183C32]" />
              <h3 className="text-base font-semibold text-[#202824]">
                Transparent Shipping
              </h3>
              <p className="text-sm text-[#525e58]">
                Free delivery on orders of ₹1,499 or more, or a flat ₹79 fee.
              </p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="h-6 w-6 text-[#183C32]" />
              <h3 className="text-base font-semibold text-[#202824]">
                Verified Purchase Reviews
              </h3>
              <p className="text-sm text-[#525e58]">
                Only customers with delivered orders can leave product reviews.
              </p>
            </div>
            <div className="space-y-2">
              <RotateCcw className="h-6 w-6 text-[#183C32]" />
              <h3 className="text-base font-semibold text-[#202824]">
                7-Day Return Window
              </h3>
              <p className="text-sm text-[#525e58]">
                Request returns directly from order details within 7 days of
                delivery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
