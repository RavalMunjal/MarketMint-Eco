"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  loginWithGoogleAction,
  registerUserAction,
} from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ActionResult } from "@/types";

interface RegisterFormProps {
  callbackUrl: string;
  isGoogleEnabled: boolean;
}

const initialState: ActionResult = {
  success: false,
  message: "",
};

export function RegisterForm({
  callbackUrl,
  isGoogleEnabled,
}: RegisterFormProps) {
  const [state, formAction, isPending] = useActionState(
    registerUserAction,
    initialState
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div className="w-full max-w-md rounded-xl border border-[#E2E5DF] bg-white p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C17C48]">
          Join MarketMint
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#183C32]">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-[#525e58]">
          Save items to your wishlist and place Cash on Delivery orders.
        </p>
      </div>

      {state.message && !state.success && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#f3c6c2] bg-[#fdeceb] p-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#b9cbb7] bg-[#DCE5DB] p-3 text-sm text-[#183C32]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">{state.message}</p>
            <Link
              href={`/login${
                callbackUrl && callbackUrl !== "/"
                  ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
                  : ""
              }`}
              className="mt-1 inline-block font-semibold underline underline-offset-4"
            >
              Proceed to Login
            </Link>
          </div>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <Input
          id="register-name"
          name="name"
          type="text"
          label="Full Name"
          placeholder="Enter your full name"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={state.fieldErrors?.name?.[0]}
        />

        <Input
          id="register-email"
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
          id="register-password"
          name="password"
          type="password"
          label="Password"
          placeholder="At least 6 characters"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={state.fieldErrors?.password?.[0]}
        />

        <Input
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={state.fieldErrors?.confirmPassword?.[0]}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? "Creating account..." : "Create Account"}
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
        Already have an account?{" "}
        <Link
          href={`/login${
            callbackUrl && callbackUrl !== "/"
              ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : ""
          }`}
          className="font-semibold text-[#183C32] underline underline-offset-4 hover:text-[#C17C48]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
