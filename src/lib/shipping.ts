export const FREE_SHIPPING_THRESHOLD = 1499;
export const STANDARD_SHIPPING_FEE = 79;

// Shared shipping rule used by cart page, checkout page, and server order creation
export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) {
    return 0;
  }
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return STANDARD_SHIPPING_FEE;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// Convert category/subcategory slugs like "home-living" or "mens-shirts" into readable labels
export function formatCatalogLabel(value: string): string {
  const customLabels: Record<string, string> = {
    "home-living": "Home & Living",
    "mens-shirts": "Men's Shirts",
    "mens-shoes": "Men's Shoes",
    "mens-watches": "Men's Watches",
    "womens-dresses": "Women's Dresses",
    "womens-bags": "Women's Bags",
    "womens-shoes": "Women's Shoes",
    "womens-jewellery": "Women's Jewellery",
    "womens-watches": "Women's Watches",
  };

  const lower = value.trim().toLowerCase();
  if (customLabels[lower]) {
    return customLabels[lower];
  }

  return value
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
