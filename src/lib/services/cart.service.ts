import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product, { type IProduct } from "@/models/Product";
import type { CartItemDTO } from "@/types";
import type { CartItemInput } from "@/lib/validations/cart.validation";
import { isValidObjectId } from "@/lib/validations/common";

interface VariantResolution {
  valid: boolean;
  variantName: string;
  price: number;
  stock: number;
  usesProductStock: boolean;
}

export function resolveProductVariant(
  product: Pick<IProduct, "price" | "stock" | "variants">,
  requestedVariant: string
): VariantResolution {
  const variants = product.variants || [];
  const trimmedVariant = requestedVariant.trim();

  if (variants.length === 0) {
    return {
      valid: true,
      variantName: "",
      price: product.price,
      stock: product.stock,
      usesProductStock: true,
    };
  }

  const matched = variants.find((v) => v.name === trimmedVariant);
  if (!matched) {
    return {
      valid: false,
      variantName: trimmedVariant,
      price: product.price,
      stock: 0,
      usesProductStock: false,
    };
  }

  const hasVariantStock = typeof matched.stock === "number";
  return {
    valid: true,
    variantName: matched.name,
    price: typeof matched.price === "number" ? matched.price : product.price,
    stock: hasVariantStock ? matched.stock! : product.stock,
    usesProductStock: !hasVariantStock,
  };
}

function normalizeAndCapItems(
  rawItems: CartItemInput[],
  productMap: Map<string, IProduct>
): CartItemDTO[] {
  // Merge identical (productId + variant) entries first
  const mergedMap = new Map<string, { productId: string; variant: string; quantity: number }>();

  for (const item of rawItems) {
    if (!isValidObjectId(item.productId) || item.quantity < 1) {
      continue;
    }
    const key = `${item.productId}::${item.variant.trim()}`;
    const existing = mergedMap.get(key);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      mergedMap.set(key, {
        productId: item.productId,
        variant: item.variant.trim(),
        quantity: item.quantity,
      });
    }
  }

  // Track combined quantity across variants that share product-level stock
  const sharedProductUsed = new Map<string, number>();
  const finalItems: CartItemDTO[] = [];

  for (const entry of mergedMap.values()) {
    const product = productMap.get(entry.productId);
    if (!product || !product.isActive || product.stock <= 0) {
      continue;
    }

    const resolved = resolveProductVariant(product, entry.variant);
    if (!resolved.valid || resolved.stock <= 0) {
      continue;
    }

    let allowedQty = Math.min(entry.quantity, resolved.stock);

    if (resolved.usesProductStock) {
      const alreadyUsed = sharedProductUsed.get(entry.productId) || 0;
      const remaining = Math.max(0, product.stock - alreadyUsed);
      allowedQty = Math.min(allowedQty, remaining);
      if (allowedQty <= 0) {
        continue;
      }
      sharedProductUsed.set(entry.productId, alreadyUsed + allowedQty);
    }

    finalItems.push({
      productId: product._id.toString(),
      name: product.name,
      price: resolved.price,
      image: product.images[0] || "",
      variant: resolved.variantName,
      quantity: allowedQty,
      stock: resolved.stock,
    });
  }

  return finalItems;
}

async function loadProductMap(productIds: string[]): Promise<Map<string, IProduct>> {
  const validIds = Array.from(new Set(productIds.filter((id) => isValidObjectId(id))));
  const productMap = new Map<string, IProduct>();

  if (validIds.length === 0) {
    return productMap;
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  });

  for (const product of products) {
    productMap.set(product._id.toString(), product);
  }

  return productMap;
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  if (!isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const rawItems: CartItemInput[] = cart.items.map((item) => ({
    productId: item.product.toString(),
    variant: item.variant || "",
    quantity: item.quantity,
  }));

  const productMap = await loadProductMap(rawItems.map((i) => i.productId));
  const normalized = normalizeAndCapItems(rawItems, productMap);

  // Clean up stale/deleted items in DB if anything was filtered
  if (normalized.length !== cart.items.length) {
    await Cart.updateOne(
      { user: userId },
      {
        $set: {
          items: normalized.map((item) => ({
            product: new mongoose.Types.ObjectId(item.productId),
            variant: item.variant,
            quantity: item.quantity,
          })),
        },
      }
    );
  }

  return normalized;
}

export async function saveUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const productMap = await loadProductMap(items.map((i) => i.productId));
  const normalized = normalizeAndCapItems(items, productMap);

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        user: new mongoose.Types.ObjectId(userId),
        items: normalized.map((item) => ({
          product: new mongoose.Types.ObjectId(item.productId),
          variant: item.variant,
          quantity: item.quantity,
        })),
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  return normalized;
}

export async function mergeGuestCartWithUserCart(
  userId: string,
  guestItems: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const existingCart = await Cart.findOne({ user: userId }).lean();
  const dbItems: CartItemInput[] = (existingCart?.items || []).map((item) => ({
    productId: item.product.toString(),
    variant: item.variant || "",
    quantity: item.quantity,
  }));

  const combined = [...dbItems, ...guestItems];
  return saveUserCart(userId, combined);
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!isValidObjectId(userId)) {
    return;
  }

  await connectToDatabase();
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
}
