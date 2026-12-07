import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../src/models/User";
import Product from "../src/models/Product";

// Load .env.local first, then .env as fallback
dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config({ path: path.join(process.cwd(), ".env") });

interface RawVariant {
  name?: string;
  label?: string;
  value?: string;
  price?: number | string;
  stock?: number | string;
}

interface RawProduct {
  name?: string;
  title?: string;
  description?: string;
  price?: number | string;
  stock?: number | string;
  category?: string;
  subCategory?: string;
  subcategory?: string;
  brand?: string;
  images?: unknown;
  image?: string;
  variants?: unknown;
  isActive?: boolean;
  isFeatured?: boolean;
}

function findProductJsonPath(): string | null {
  const candidates = [
    path.join(process.cwd(), "product.json"),
    path.join(process.cwd(), "data", "product.json"),
    path.join(process.cwd(), "scripts", "product.json"),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return filePath;
    }
  }

  return null;
}

function normalizeVariants(rawVariants: unknown) {
  if (!Array.isArray(rawVariants)) {
    return [];
  }

  const normalized: Array<{ name: string; price?: number; stock?: number }> = [];

  for (const item of rawVariants) {
    if (typeof item === "string" && item.trim()) {
      normalized.push({ name: item.trim() });
      continue;
    }

    if (item && typeof item === "object") {
      const obj = item as RawVariant;
      const variantName = (obj.name || obj.label || obj.value || "").trim();
      if (!variantName) {
        continue;
      }

      const parsedPrice =
        obj.price !== undefined && obj.price !== "" ? Number(obj.price) : undefined;
      const parsedStock =
        obj.stock !== undefined && obj.stock !== "" ? Number(obj.stock) : undefined;

      normalized.push({
        name: variantName,
        price: parsedPrice && parsedPrice > 0 ? parsedPrice : undefined,
        stock:
          parsedStock !== undefined && !Number.isNaN(parsedStock) && parsedStock >= 0
            ? Math.floor(parsedStock)
            : undefined,
      });
    }
  }

  return normalized;
}

function normalizeImages(raw: RawProduct): string[] {
  if (Array.isArray(raw.images)) {
    return raw.images
      .filter((img): img is string => typeof img === "string" && img.trim().length > 0)
      .map((img) => img.trim());
  }

  if (typeof raw.image === "string" && raw.image.trim().length > 0) {
    return [raw.image.trim()];
  }

  return [];
}

function normalizeProduct(raw: RawProduct) {
  const name = (raw.name || raw.title || "").trim();
  const description = (raw.description || "").trim();
  const price = Number(raw.price);
  const stock = raw.stock !== undefined ? Math.floor(Number(raw.stock)) : 0;
  const category = (raw.category || "").trim();
  const subCategory = (raw.subCategory || raw.subcategory || "General").trim();
  const brand = (raw.brand || "MarketMint").trim();
  const images = normalizeImages(raw);
  const variants = normalizeVariants(raw.variants);

  if (!name || !description || !category || Number.isNaN(price) || price <= 0) {
    return null;
  }

  if (Number.isNaN(stock) || stock < 0) {
    return null;
  }

  return {
    name,
    description,
    price,
    stock,
    category,
    subCategory,
    brand,
    images,
    variants,
    rating: 0,
    numReviews: 0,
    isActive: raw.isActive !== false,
    isFeatured: Boolean(raw.isFeatured),
  };
}

async function seedAdmin() {
  const adminName = process.env.ADMIN_NAME?.trim() || "MarketMint Admin";
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!adminEmail || !adminPassword) {
    console.log(
      "Admin seed skipped: ADMIN_EMAIL or ADMIN_PASSWORD is not set in environment variables."
    );
    return;
  }

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    if (existingAdmin.role !== "ADMIN") {
      existingAdmin.role = "ADMIN";
      await existingAdmin.save();
      console.log(`Updated existing user (${adminEmail}) to ADMIN role.`);
    } else {
      console.log(`Admin account already exists (${adminEmail}). Skipped.`);
    }
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);
  await User.create({
    name: adminName,
    email: adminEmail,
    password: hashedPassword,
    role: "ADMIN",
  });

  console.log(`Created initial admin account (${adminEmail}).`);
}

async function seedProducts() {
  const productFilePath = findProductJsonPath();

  if (!productFilePath) {
    console.log(
      "No product.json file found in project root, /data, or /scripts. Zero products imported."
    );
    return;
  }

  const fileContents = fs.readFileSync(productFilePath, "utf-8");
  const parsedJson = JSON.parse(fileContents) as unknown;

  const rawProducts: RawProduct[] = Array.isArray(parsedJson)
    ? parsedJson
    : parsedJson &&
        typeof parsedJson === "object" &&
        Array.isArray((parsedJson as { products?: unknown }).products)
      ? ((parsedJson as { products: RawProduct[] }).products)
      : [];

  let insertedCount = 0;
  let skippedCount = 0;
  let invalidCount = 0;

  for (const item of rawProducts) {
    const normalized = normalizeProduct(item);
    if (!normalized) {
      invalidCount += 1;
      continue;
    }

    const existing = await Product.findOne({
      name: normalized.name,
      brand: normalized.brand,
      category: normalized.category,
    }).select("_id");

    if (existing) {
      skippedCount += 1;
      continue;
    }

    await Product.create(normalized);
    insertedCount += 1;
  }

  console.log(
    `Product import summary from ${path.basename(productFilePath)}: ${insertedCount} inserted, ${skippedCount} already existed (skipped), ${invalidCount} invalid.`
  );
}

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required to run the seed script.");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB.");

  try {
    await seedAdmin();
    await seedProducts();
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

main().catch((error) => {
  console.error("Seed script failed:", error);
  process.exit(1);
});
