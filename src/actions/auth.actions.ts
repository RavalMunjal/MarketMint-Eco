"use server";

import bcrypt from "bcrypt";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { getApiUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import {
  loginSchema,
  profileUpdateSchema,
  registerSchema,
} from "@/lib/validations/auth.validation";
import { formatZodErrors, getSafeCallbackUrl } from "@/lib/validations/common";
import type { ActionResult } from "@/types";

export async function registerUserAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const raw = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      confirmPassword: String(formData.get("confirmPassword") || ""),
    };

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the highlighted errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const normalizedEmail = parsed.data.email.toLowerCase().trim();

    await connectToDatabase();
    const existing = await User.findOne({ email: normalizedEmail }).select("_id");
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: {
          email: ["An account with this email already exists."],
        },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    // Always force USER role during public registration
    await User.create({
      name: parsed.data.name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created successfully. You can now sign in.",
    };
  } catch {
    return {
      success: false,
      message: "Could not create your account. Please try again.",
    };
  }
}

export async function loginWithCredentialsAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    email: String(formData.get("email") || ""),
    password: String(formData.get("password") || ""),
  };
  const callbackUrl = getSafeCallbackUrl(
    String(formData.get("callbackUrl") || "/"),
    "/"
  );

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a valid email and password.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  let shouldRedirect = false;

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    shouldRedirect = true;
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }
    return {
      success: false,
      message: "Unable to sign in right now. Please try again.",
    };
  }

  if (shouldRedirect) {
    redirect(callbackUrl);
  }

  return { success: true, message: "Signed in successfully." };
}

export async function loginWithGoogleAction(callbackUrl: string = "/") {
  const safeTarget = getSafeCallbackUrl(callbackUrl, "/");
  await signIn("google", { redirectTo: safeTarget });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

export async function updateProfileAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult<{ name: string }>> {
  try {
    const user = await getApiUser();
    if (!user) {
      return {
        success: false,
        message: "Please sign in to update your profile.",
      };
    }

    const parsed = profileUpdateSchema.safeParse({
      name: String(formData.get("name") || ""),
    });

    if (!parsed.success) {
      return {
        success: false,
        message: "Please provide a valid name.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    await connectToDatabase();
    await User.updateOne(
      { _id: user.id },
      { $set: { name: parsed.data.name } }
    );

    revalidatePath("/account");
    return {
      success: true,
      message: "Profile updated successfully.",
      data: { name: parsed.data.name },
    };
  } catch {
    return {
      success: false,
      message: "Failed to update profile. Please try again.",
    };
  }
}
