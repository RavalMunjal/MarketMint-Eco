"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { type ProductFormInput } from "@/lib/validations/product.validation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ActionResult, ProductDTO } from "@/types";

const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(140, "Product name cannot exceed 140 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(4000, "Description is too long."),
  brand: z
    .string()
    .trim()
    .min(2, "Brand name is required.")
    .max(80, "Brand name is too long."),
  category: z
    .string()
    .trim()
    .min(2, "Category is required.")
    .max(80, "Category name is too long."),
  subCategory: z
    .string()
    .trim()
    .min(1, "Subcategory is required.")
    .max(80, "Subcategory name is too long."),
  price: z
    .number({ message: "Price must be a valid number." })
    .positive("Price must be greater than 0."),
  stock: z
    .number({ message: "Stock must be a valid number." })
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative."),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .refine(
            (val) =>
              val.startsWith("http://") ||
              val.startsWith("https://") ||
              val.startsWith("/"),
            "Image must be a valid URL or relative path."
          ),
      })
    )
    .min(1, "At least one product image URL is required."),
  variants: z.array(
    z.object({
      name: z.string().trim().min(1, "Variant name is required."),
      price: z.string().trim(),
      stock: z.string().trim(),
    })
  ),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
  onSubmitAction: (
    data: ProductFormInput
  ) => Promise<ActionResult<ProductDTO>>;
}

export function ProductForm({
  mode,
  initialProduct,
  onSubmitAction,
}: ProductFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name || "",
      description: initialProduct?.description || "",
      brand: initialProduct?.brand || "",
      category: initialProduct?.category || "",
      subCategory: initialProduct?.subCategory || "General",
      price: initialProduct?.price ?? 0,
      stock: initialProduct?.stock ?? 0,
      images:
        initialProduct && initialProduct.images.length > 0
          ? initialProduct.images.map((url) => ({ url }))
          : [{ url: "" }],
      variants:
        initialProduct && initialProduct.variants.length > 0
          ? initialProduct.variants.map((v) => ({
              name: v.name,
              price: v.price !== undefined ? String(v.price) : "",
              stock: v.stock !== undefined ? String(v.stock) : "",
            }))
          : [],
      isActive: initialProduct ? initialProduct.isActive : true,
      isFeatured: initialProduct ? Boolean(initialProduct.isFeatured) : false,
    },
  });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({ control, name: "images" });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: "variants" });

  async function onSubmit(values: ProductFormValues) {
    if (submitting) return;
    setServerError("");

    const payload: ProductFormInput = {
      name: values.name,
      description: values.description,
      brand: values.brand,
      category: values.category,
      subCategory: values.subCategory || "General",
      price: Number(values.price),
      stock: Math.floor(Number(values.stock)),
      images: values.images.map((item) => item.url),
      variants: values.variants.map((v) => ({
        name: v.name,
        price: v.price !== "" ? Number(v.price) : undefined,
        stock: v.stock !== "" ? Math.floor(Number(v.stock)) : undefined,
      })),
      isActive: values.isActive,
      isFeatured: values.isFeatured,
    };

    setSubmitting(true);
    const result = await onSubmitAction(payload);

    if (!result.success) {
      setServerError(result.message);
      setSubmitting(false);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-3xl rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-6"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-[#f3c6c2] bg-[#fdeceb] p-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="product-name"
          label="Product Name"
          placeholder="Organic Cotton Tote Bag"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          id="product-brand"
          label="Brand"
          placeholder="MarketMint Essentials"
          error={errors.brand?.message}
          {...register("brand")}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="product-description"
          className="block text-sm font-medium text-[#202824]"
        >
          Description
        </label>
        <textarea
          id="product-description"
          rows={4}
          placeholder="Describe materials, dimensions, and key product details..."
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#202824] focus:border-[#183C32] focus:outline-none ${
            errors.description ? "border-[#B42318]" : "border-[#E2E5DF]"
          }`}
          {...register("description")}
        />
        {errors.description?.message && (
          <p role="alert" className="text-xs font-medium text-[#B42318]">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="product-category"
          label="Category"
          placeholder="Home & Living"
          error={errors.category?.message}
          {...register("category")}
        />
        <Input
          id="product-subcategory"
          label="Subcategory"
          placeholder="Storage & Bags"
          error={errors.subCategory?.message}
          {...register("subCategory")}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="product-price"
          type="number"
          step="0.01"
          min="0.01"
          label="Price (₹)"
          error={errors.price?.message}
          {...register("price", { valueAsNumber: true })}
        />
        <Input
          id="product-stock"
          type="number"
          min="0"
          step="1"
          label="Stock Quantity"
          error={errors.stock?.message}
          {...register("stock", { valueAsNumber: true })}
        />
      </div>

      {/* Image URLs */}
      <div className="space-y-3 border-t border-[#E2E5DF] pt-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-[#183C32]">
            Product Image URLs
          </label>
          <button
            type="button"
            onClick={() => appendImage({ url: "" })}
            className="inline-flex items-center gap-1 rounded-md border border-[#E2E5DF] px-2.5 py-1 text-xs font-semibold text-[#183C32] hover:bg-[#F6F4EE] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Image URL
          </button>
        </div>

        <div className="space-y-2">
          {imageFields.map((field, index) => (
            <div key={field.id} className="space-y-1">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="https://example.com/product.jpg"
                  aria-label={`Image URL ${index + 1}`}
                  className="flex-1 rounded-lg border border-[#E2E5DF] bg-white px-3 py-2 text-sm"
                  {...register(`images.${index}.url`)}
                />
                {imageFields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label="Remove image URL"
                    className="rounded-lg border border-[#f3c6c2] p-2 text-[#B42318] hover:bg-[#fdeceb] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              {errors.images?.[index]?.url?.message && (
                <p role="alert" className="text-xs font-medium text-[#B42318]">
                  {errors.images[index]?.url?.message}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Variants */}
      <div className="space-y-3 border-t border-[#E2E5DF] pt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#183C32]">
              Variants (Optional)
            </p>
            <p className="text-xs text-[#6b7570]">
              Add sizes or colors. Leave variant price/stock blank to inherit
              base product values.
            </p>
          </div>
          <button
            type="button"
            onClick={() => appendVariant({ name: "", price: "", stock: "" })}
            className="inline-flex items-center gap-1 rounded-md border border-[#E2E5DF] px-2.5 py-1 text-xs font-semibold text-[#183C32] hover:bg-[#F6F4EE] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Variant
          </button>
        </div>

        {variantFields.length > 0 && (
          <div className="space-y-2">
            {variantFields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-2 rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] p-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  placeholder="Variant name (e.g. Medium / Olive)"
                  className="rounded-md border border-[#E2E5DF] bg-white px-3 py-1.5 text-sm sm:col-span-5"
                  {...register(`variants.${index}.name`)}
                />
                <input
                  type="number"
                  placeholder="Price (optional)"
                  className="rounded-md border border-[#E2E5DF] bg-white px-3 py-1.5 text-sm sm:col-span-3"
                  {...register(`variants.${index}.price`)}
                />
                <input
                  type="number"
                  placeholder="Stock (optional)"
                  className="rounded-md border border-[#E2E5DF] bg-white px-3 py-1.5 text-sm sm:col-span-3"
                  {...register(`variants.${index}.stock`)}
                />
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  aria-label="Remove variant"
                  className="flex items-center justify-center rounded-md border border-[#f3c6c2] bg-white p-1.5 text-[#B42318] hover:bg-[#fdeceb] sm:col-span-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Toggles */}
      <div className="flex flex-wrap gap-6 border-t border-[#E2E5DF] pt-4">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#202824] cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#183C32]"
            {...register("isActive")}
          />
          Active on Storefront
        </label>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#202824] cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#183C32]"
            {...register("isFeatured")}
          />
          Featured Product
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting
            ? "Saving..."
            : mode === "create"
              ? "Create Product"
              : "Save Changes"}
        </Button>
        <Link
          href="/admin/products"
          className="rounded-lg border border-[#E2E5DF] bg-white px-4 py-2.5 text-sm font-medium text-[#202824] hover:border-[#183C32]"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
