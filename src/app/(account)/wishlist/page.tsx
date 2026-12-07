import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getProductsByIds } from "@/lib/services/product.service";
import { WishlistClient } from "@/components/store/WishlistClient";

export const metadata: Metadata = {
  title: "Wishlist",
};

async function WishlistContent() {
  const user = await requireUser("/wishlist");
  await connectToDatabase();

  const dbUser = await User.findById(user.id).select("wishlist").lean();
  const savedIds = (dbUser?.wishlist || []).map((id) => id.toString());
  const products = await getProductsByIds(savedIds);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Saved Items
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#183C32]">My Wishlist</h1>
      </div>

      <WishlistClient initialProducts={products} />
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="h-64 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
        </div>
      }
    >
      <WishlistContent />
    </Suspense>
  );
}
