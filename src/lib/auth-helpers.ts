import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getSafeCallbackUrl } from "@/lib/validations/common";
import type { UserRole } from "@/types";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
}

// Reads the current user from MongoDB so deleted users or updated roles take effect immediately
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  await connectToDatabase();
  const dbUser = await User.findById(userId).select("name email image role").lean();

  if (!dbUser) {
    return null;
  }

  return {
    id: dbUser._id.toString(),
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image || "",
    role: dbUser.role,
  };
}

// Page-level helper: redirects guests to login with safe callbackUrl
export async function requireUser(callbackPath: string = "/"): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    const safeCallback = getSafeCallbackUrl(callbackPath, "/");
    redirect(`/login?callbackUrl=${encodeURIComponent(safeCallback)}`);
  }
  return user;
}

// Page-level helper for /admin routes
export async function requireAdmin(
  callbackPath: string = "/admin"
): Promise<{ user: AuthenticatedUser; isAdmin: boolean }> {
  const user = await requireUser(callbackPath);
  return {
    user,
    isAdmin: user.role === "ADMIN",
  };
}

// API and Server Action helper: never redirects, returns null when unauthenticated
export async function getApiUser(): Promise<AuthenticatedUser | null> {
  return getCurrentUser();
}

export async function getApiAdmin(): Promise<
  | { status: 200; user: AuthenticatedUser }
  | { status: 401 | 403; error: string }
> {
  const user = await getCurrentUser();
  if (!user) {
    return { status: 401, error: "Authentication required." };
  }
  if (user.role !== "ADMIN") {
    return { status: 403, error: "Admin access is required." };
  }
  return { status: 200, user };
}
