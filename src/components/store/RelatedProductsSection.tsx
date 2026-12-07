import { getCachedRelatedProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getCachedRelatedProducts(productId, category, 4);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-[#E2E5DF] pt-10">
      <h2 className="text-xl font-bold text-[#183C32]">Related Products</h2>
      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
