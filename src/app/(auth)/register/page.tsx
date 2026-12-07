import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isGoogleAuthConfigured } from "@/auth";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getSafeCallbackUrl } from "@/lib/validations/common";
import { RegisterForm } from "@/components/forms/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
};

interface RegisterPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

async function RegisterContent({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params.callbackUrl, "/");

  const currentUser = await getCurrentUser();
  if (currentUser) {
    redirect(callbackUrl);
  }

  return (
    <RegisterForm
      callbackUrl={callbackUrl}
      isGoogleEnabled={isGoogleAuthConfigured}
    />
  );
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-full max-w-md animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
      }
    >
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}
