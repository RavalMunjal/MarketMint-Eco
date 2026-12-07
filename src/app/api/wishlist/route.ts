import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/api-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { isValidObjectId } from "@/lib/validations/common";
import Product from "@/models/Product";
import User from "@/models/User";

const wishlistBodySchema = z.object({
  productIds: z.array(z.string().trim()).max(100),
  mode: z.enum(["replace", "merge"]).optional(),
});

export async function GET() {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const dbUser = await User.findById(user.id).select("wishlist").lean();
    const savedIds = (dbUser?.wishlist || []).map((id) => id.toString());

    const activeProducts =
      savedIds.length > 0
        ? await Product.find({ _id: { $in: savedIds }, isActive: true })
            .select("_id")
            .lean()
        : [];

    const activeIds = activeProducts.map((p) => p._id.toString());
    return NextResponse.json({ productIds: activeIds }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load wishlist." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const validation = wishlistBodySchema.safeParse(parsedBody.data);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid wishlist data." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const validIds = Array.from(
      new Set(validation.data.productIds.filter((id) => isValidObjectId(id)))
    );

    let combinedIds = validIds;
    if (validation.data.mode === "merge") {
      const dbUser = await User.findById(user.id).select("wishlist").lean();
      const existingIds = (dbUser?.wishlist || []).map((id) => id.toString());
      combinedIds = Array.from(new Set([...existingIds, ...validIds]));
    }

    const activeProducts =
      combinedIds.length > 0
        ? await Product.find({ _id: { $in: combinedIds }, isActive: true })
            .select("_id")
            .lean()
        : [];

    const activeIds = activeProducts.map((p) => p._id.toString());

    await User.updateOne(
      { _id: user.id },
      {
        $set: {
          wishlist: activeIds.map((id) => new mongoose.Types.ObjectId(id)),
        },
      }
    );

    return NextResponse.json({ productIds: activeIds }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update wishlist." },
      { status: 500 }
    );
  }
}
