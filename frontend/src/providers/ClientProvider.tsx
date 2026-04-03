"use client";

import { AuthProvider } from "@/providers/AuthProvider";

export default function ClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
