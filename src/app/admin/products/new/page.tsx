import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { createProductAction } from "@/actions/product.actions";
import { ProductForm } from "@/components/forms/ProductForm";

export const metadata: Metadata = {
  title: "Add Product",
};

export default async function NewProductPage() {
  const { isAdmin } = await requireAdmin("/admin/products/new");
  if (!isAdmin) return null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Catalog Management
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">
          Add New Product
        </h1>
      </div>

      <ProductForm mode="create" onSubmitAction={createProductAction} />
    </div>
  );
}
