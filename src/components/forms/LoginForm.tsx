"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  loginWithCredentialsAction,
  loginWithGoogleAction,
} from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ActionResult } from "@/types";

interface LoginFormProps {
  callbackUrl: string;
  authError?: string;
  isGoogleEnabled: boolean;
}

const initialState: ActionResult<{ redirectTo?: string }> = {
  success: false,
  message: "",
};

export function LoginForm({
  callbackUrl,
  authError,
  isGoogleEnabled,
}: LoginFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const [state, formAction, isPending] = useActionState(
    loginWithCredentialsAction,
    initialState
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (state.success && state.data?.redirectTo) {
      const target = state.data.redirectTo;
      update().then(() => {
        router.replace(target);
        router.refresh();
      });
    }
  }, [state, router, update]);

  const errorMessage =
    state.message && !state.success
      ? state.message
      : authError === "OAuthAccountNotLinked"
        ? "This email already has a password-based account. Please sign in using your email and password."
        : authError
          ? "Authentication failed. Please try again."
          : "";

  return (
    <div className="w-full max-w-md rounded-xl border border-[#E2E5DF] bg-white p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Welcome Back
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#183C32]">
          Sign in to MarketMint
        </h1>
        <p className="mt-1 text-sm text-[#525e58]">
          Access your orders, saved wishlist, and synced shopping cart.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#f3c6c2] bg-[#fdeceb] p-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#b9cbb7] bg-[#DCE5DB] p-3 text-sm text-[#183C32]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        <Input
          id="login-email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="you@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={state.fieldErrors?.email?.[0]}
        />

        <Input
          id="login-password"
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={state.fieldErrors?.password?.[0]}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E2E5DF]" />
        <span className="text-xs font-medium uppercase text-[#6b7570]">or</span>
        <div className="h-px flex-1 bg-[#E2E5DF]" />
      </div>

      {isGoogleEnabled ? (
        <form action={loginWithGoogleAction.bind(null, callbackUrl)}>
          <Button type="submit" variant="outline" size="lg" className="w-full">
            Continue with Google
          </Button>
        </form>
      ) : (
        <div className="rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] p-3 text-xs text-[#525e58]">
          Google OAuth is ready—configure{" "}
          <code className="font-mono text-[#183C32]">AUTH_GOOGLE_ID</code> and{" "}
          <code className="font-mono text-[#183C32]">AUTH_GOOGLE_SECRET</code> in{" "}
          <code className="font-mono text-[#183C32]">.env.local</code> to enable
          Google Sign-In.
        </div>
      )}

      <p className="mt-6 text-center text-sm text-[#525e58]">
        New to MarketMint?{" "}
        <Link
          href={`/register${
            callbackUrl && callbackUrl !== "/"
              ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : ""
          }`}
          className="font-semibold text-[#183C32] underline underline-offset-4 hover:text-[#C17C48]"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
