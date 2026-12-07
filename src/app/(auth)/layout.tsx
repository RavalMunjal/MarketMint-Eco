import { Suspense, type ReactNode } from "react";
import { StoreNavbar } from "@/components/store/StoreNavbar";
import { StoreFooter } from "@/components/store/StoreFooter";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <header className="h-16 border-b border-[#E2E5DF] bg-white" />
        }
      >
        <StoreNavbar />
      </Suspense>
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        {children}
      </main>
      <StoreFooter />
    </div>
  );
}
