"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { SessionSyncBridge } from "@/components/store/SessionSyncBridge";

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <SessionSyncBridge />
      {children}
    </SessionProvider>
  );
}
