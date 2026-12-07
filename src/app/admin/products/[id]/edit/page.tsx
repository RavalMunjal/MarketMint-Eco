import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { updateProductAction } from "@/actions/product.actions";
import { getProductById } from "@/lib/services/product.service";
import { ProductForm } from "@/components/forms/ProductForm";

export const metadata: Metadata = {
  title: "Edit Product",
};

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const { isAdmin } = await requireAdmin(`/admin/products/${id}/edit`);
  if (!isAdmin) return null;

  const product = await getProductById(id, true);
  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Catalog Management
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-[#183C32]">
          Edit Product: {product.name}
        </h1>
      </div>

      <ProductForm
        mode="edit"
        initialProduct={product}
        onSubmitAction={boundUpdateAction}
      />
    </div>
  );
}
