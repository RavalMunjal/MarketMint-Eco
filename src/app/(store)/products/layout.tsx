import { Suspense, type ReactNode } from "react";
import { getCachedFilterOptions } from "@/lib/services/product.service";
import { MobileFilterDrawer } from "@/components/store/MobileFilterDrawer";
import { ProductFiltersSidebar } from "@/components/store/ProductFiltersSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const filterOptions = await getCachedFilterOptions();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <MobileFilterDrawer>
            <Suspense
              fallback={
                <div className="h-72 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
              }
            >
              <ProductFiltersSidebar options={filterOptions} />
            </Suspense>
          </MobileFilterDrawer>
        </div>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
