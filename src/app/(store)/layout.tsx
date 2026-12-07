import { Suspense, type ReactNode } from "react";
import { StoreNavbar } from "@/components/store/StoreNavbar";
import { StoreFooter } from "@/components/store/StoreFooter";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={
          <header className="h-16 border-b border-[#E2E5DF] bg-white" />
        }
      >
        <StoreNavbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}
