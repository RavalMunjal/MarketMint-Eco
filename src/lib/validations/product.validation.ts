import { z } from "zod";

export const productVariantSchema = z.object({
  name: z.string().trim().min(1, "Variant name is required."),
  price: z.number().positive("Variant price must be greater than 0.").optional(),
  stock: z
    .number()
    .int("Variant stock must be a whole number.")
    .min(0, "Variant stock cannot be negative.")
    .optional(),
});

export const productSchema = z.object({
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
      z
        .string()
        .trim()
        .refine(
          (val) => val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/"),
          "Image must be a valid URL or relative path."
        )
    )
    .min(1, "At least one product image URL is required."),
  variants: z.array(productVariantSchema),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export type ProductFormInput = z.infer<typeof productSchema>;
