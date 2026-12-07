import { cacheLife, cacheTag } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import Product, { type IProduct } from "@/models/Product";
import Order from "@/models/Order";
import { isValidObjectId } from "@/lib/validations/common";
import type { ProductDTO } from "@/types";
import type { ProductFormInput } from "@/lib/validations/product.validation";

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function serializeProduct(doc: {
  _id: { toString(): string };
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory?: string;
  brand: string;
  images?: string[];
  variants?: Array<{ name: string; price?: number; stock?: number }>;
  rating?: number;
  numReviews?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}): ProductDTO {
  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    price: doc.price,
    stock: doc.stock,
    category: doc.category,
    subCategory: doc.subCategory || "General",
    brand: doc.brand,
    images: Array.isArray(doc.images) ? doc.images : [],
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v) => ({
          name: v.name,
          price: v.price,
          stock: v.stock,
        }))
      : [],
    rating: doc.rating ?? 0,
    numReviews: doc.numReviews ?? 0,
    isActive: doc.isActive !== false,
    isFeatured: Boolean(doc.isFeatured),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
  };
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  activeFilter?: "active" | "inactive" | "all";
}

export interface ProductListResult {
  products: ProductDTO[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export async function queryProducts(
  params: ProductQueryParams = {}
): Promise<ProductListResult> {
  if (!process.env.MONGODB_URI) {
    return { products: [], totalCount: 0, totalPages: 0, currentPage: 1 };
  }

  await connectToDatabase();

  const limit = Math.max(1, Math.min(params.limit || 12, 48));
  const requestedPage = Math.max(1, Math.floor(params.page || 1));

  const filter: Record<string, unknown> = {};

  if (params.activeFilter === "inactive") {
    filter.isActive = false;
  } else if (params.activeFilter !== "all") {
    filter.isActive = true;
  }

  if (params.category && params.category.trim()) {
    filter.category = {
      $regex: `^${escapeRegex(params.category.trim())}$`,
      $options: "i",
    };
  }

  if (params.subCategory && params.subCategory.trim()) {
    filter.subCategory = {
      $regex: `^${escapeRegex(params.subCategory.trim())}$`,
      $options: "i",
    };
  }

  if (params.brand && params.brand.trim()) {
    filter.brand = {
      $regex: `^${escapeRegex(params.brand.trim())}$`,
      $options: "i",
    };
  }

  if (
    (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) ||
    (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice))
  ) {
    const priceQuery: Record<string, number> = {};
    if (params.minPrice !== undefined && params.minPrice >= 0) {
      priceQuery.$gte = params.minPrice;
    }
    if (params.maxPrice !== undefined && params.maxPrice >= 0) {
      priceQuery.$lte = params.maxPrice;
    }
    if (Object.keys(priceQuery).length > 0) {
      filter.price = priceQuery;
    }
  }

  if (params.search && params.search.trim()) {
    const safePattern = escapeRegex(params.search.trim());
    filter.$or = [
      { name: { $regex: safePattern, $options: "i" } },
      { brand: { $regex: safePattern, $options: "i" } },
      { category: { $regex: safePattern, $options: "i" } },
      { subCategory: { $regex: safePattern, $options: "i" } },
      { description: { $regex: safePattern, $options: "i" } },
    ];
  }

  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  if (params.sort === "price-asc") {
    sortOption = { price: 1, createdAt: -1 };
  } else if (params.sort === "price-desc") {
    sortOption = { price: -1, createdAt: -1 };
  } else if (params.sort === "rating") {
    sortOption = { rating: -1, numReviews: -1, createdAt: -1 };
  }

  const totalCount = await Product.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * limit;

  const docs = await Product.find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    products: docs.map((doc) => serializeProduct(doc)),
    totalCount,
    totalPages: totalCount === 0 ? 0 : totalPages,
    currentPage,
  };
}

export async function getCachedStorefrontProducts(
  params: ProductQueryParams = {}
): Promise<ProductListResult> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products");
  return queryProducts({ ...params, activeFilter: "active" });
}

export interface FilterOptionsResult {
  categories: string[];
  subCategoriesByCategory: Record<string, string[]>;
  brands: string[];
}

export async function getCachedFilterOptions(): Promise<FilterOptionsResult> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products", "categories");

  if (!process.env.MONGODB_URI) {
    return { categories: [], subCategoriesByCategory: {}, brands: [] };
  }

  await connectToDatabase();

  const docs = await Product.find({ isActive: true })
    .select("category subCategory brand")
    .lean();

  const categorySet = new Set<string>();
  const brandSet = new Set<string>();
  const subMap: Record<string, Set<string>> = {};

  for (const doc of docs) {
    if (doc.category) {
      categorySet.add(doc.category);
      if (!subMap[doc.category]) {
        subMap[doc.category] = new Set<string>();
      }
      if (doc.subCategory) {
        subMap[doc.category].add(doc.subCategory);
      }
    }
    if (doc.brand) {
      brandSet.add(doc.brand);
    }
  }

  const subCategoriesByCategory: Record<string, string[]> = {};
  for (const [cat, subs] of Object.entries(subMap)) {
    subCategoriesByCategory[cat] = Array.from(subs).sort();
  }

  return {
    categories: Array.from(categorySet).sort(),
    subCategoriesByCategory,
    brands: Array.from(brandSet).sort(),
  };
}

export interface CategorySummary {
  name: string;
  count: number;
  image: string;
  subCategories: Array<{ name: string; count: number }>;
}

export async function getCachedCategories(): Promise<CategorySummary[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products", "categories");

  if (!process.env.MONGODB_URI) {
    return [];
  }

  await connectToDatabase();

  const rows = await Product.aggregate<{
    _id: { category: string; subCategory: string };
    count: number;
    sampleImage: string;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: {
          category: "$category",
          subCategory: { $ifNull: ["$subCategory", "General"] },
        },
        count: { $sum: 1 },
        sampleImage: { $first: { $arrayElemAt: ["$images", 0] } },
      },
    },
    { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
  ]);

  const categoryMap = new Map<string, CategorySummary>();

  for (const row of rows) {
    const catName = row._id.category;
    const existing = categoryMap.get(catName);
    if (!existing) {
      categoryMap.set(catName, {
        name: catName,
        count: row.count,
        image: row.sampleImage || "",
        subCategories: [{ name: row._id.subCategory, count: row.count }],
      });
    } else {
      existing.count += row.count;
      if (!existing.image && row.sampleImage) {
        existing.image = row.sampleImage;
      }
      existing.subCategories.push({
        name: row._id.subCategory,
        count: row.count,
      });
    }
  }

  return Array.from(categoryMap.values());
}

export async function getCachedHomeCatalog(): Promise<{
  categories: CategorySummary[];
  featuredProducts: ProductDTO[];
  newArrivals: ProductDTO[];
}> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products", "categories", "home");

  if (!process.env.MONGODB_URI) {
    return { categories: [], featuredProducts: [], newArrivals: [] };
  }

  await connectToDatabase();

  const [categories, featuredDocs, newArrivalDocs] = await Promise.all([
    getCachedCategories(),
    Product.find({ isActive: true })
      .sort({ isFeatured: -1, rating: -1, createdAt: -1 })
      .limit(4)
      .lean(),
    Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  return {
    categories: categories.slice(0, 6),
    featuredProducts: featuredDocs.map((doc) => serializeProduct(doc)),
    newArrivals: newArrivalDocs.map((doc) => serializeProduct(doc)),
  };
}

export async function getProductById(
  id: string,
  includeInactive: boolean = false
): Promise<ProductDTO | null> {
  if (!isValidObjectId(id) || !process.env.MONGODB_URI) {
    return null;
  }

  await connectToDatabase();
  const query: Record<string, unknown> = { _id: id };
  if (!includeInactive) {
    query.isActive = true;
  }

  const doc = await Product.findOne(query).lean();
  if (!doc) {
    return null;
  }

  return serializeProduct(doc);
}

export async function getCachedProductById(
  id: string
): Promise<ProductDTO | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products", `product-${id}`);
  return getProductById(id, false);
}

export async function getCachedRelatedProducts(
  productId: string,
  category: string,
  limit: number = 4
): Promise<ProductDTO[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("products");

  if (!isValidObjectId(productId) || !process.env.MONGODB_URI) {
    return [];
  }

  await connectToDatabase();
  const docs = await Product.find({
    _id: { $ne: productId },
    category,
    isActive: true,
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((doc) => serializeProduct(doc));
}

export async function getActiveProductIdsForStaticParams(): Promise<string[]> {
  if (!process.env.MONGODB_URI) {
    return [];
  }

  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("_id")
      .lean();
    return docs.map((doc) => doc._id.toString());
  } catch {
    return [];
  }
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  const validIds = ids.filter((id) => isValidObjectId(id));
  if (validIds.length === 0 || !process.env.MONGODB_URI) {
    return [];
  }

  await connectToDatabase();
  const docs = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  return docs.map((doc) => serializeProduct(doc));
}

export async function createProduct(
  input: ProductFormInput
): Promise<ProductDTO> {
  await connectToDatabase();
  const created: IProduct = await Product.create(input);
  return serializeProduct(created.toObject());
}

export async function updateProductById(
  id: string,
  input: Partial<ProductFormInput>
): Promise<ProductDTO | null> {
  if (!isValidObjectId(id)) {
    return null;
  }

  await connectToDatabase();
  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updated) {
    return null;
  }

  return serializeProduct(updated);
}

export async function deleteOrDeactivateProduct(id: string): Promise<{
  found: boolean;
  mode: "deleted" | "deactivated" | "none";
}> {
  if (!isValidObjectId(id)) {
    return { found: false, mode: "none" };
  }

  await connectToDatabase();
  const existing = await Product.findById(id).select("_id isActive");
  if (!existing) {
    return { found: false, mode: "none" };
  }

  const referencedInOrder = await Order.exists({ "items.product": id });
  if (referencedInOrder) {
    existing.isActive = false;
    await existing.save();
    return { found: true, mode: "deactivated" };
  }

  await Product.deleteOne({ _id: id });
  return { found: true, mode: "deleted" };
}

export async function reactivateProductById(id: string): Promise<boolean> {
  if (!isValidObjectId(id)) {
    return false;
  }

  await connectToDatabase();
  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: { isActive: true } },
    { returnDocument: "after" }
  );
  return Boolean(updated);
}
