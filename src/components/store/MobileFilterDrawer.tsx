"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";

interface MobileFilterDrawerProps {
  children: ReactNode;
}

// Client Component receiving server-rendered or modular filter content via children
export function MobileFilterDrawer({ children }: MobileFilterDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E5DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#183C32]"
        >
          {isOpen ? (
            <>
              <X className="h-4 w-4" />
              Hide Filters
            </>
          ) : (
            <>
              <SlidersHorizontal className="h-4 w-4" />
              Show Filters
            </>
          )}
        </button>
      </div>

      <div className={`${isOpen ? "block" : "hidden"} lg:block`}>{children}</div>
    </div>
  );
}
