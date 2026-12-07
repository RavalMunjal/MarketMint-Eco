import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isGoogleAuthConfigured } from "@/auth";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getSafeCallbackUrl } from "@/lib/validations/common";
import { LoginForm } from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Login",
};

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
    registered?: string;
  }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params.callbackUrl, "/");

  const currentUser = await getCurrentUser();
  if (currentUser) {
    redirect(callbackUrl);
  }

  return (
    <LoginForm
      callbackUrl={callbackUrl}
      authError={params.error}
      registered={params.registered === "1"}
      isGoogleEnabled={isGoogleAuthConfigured}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-full max-w-md animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
