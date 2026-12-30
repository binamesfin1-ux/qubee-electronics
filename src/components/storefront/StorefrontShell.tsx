"use client";

import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";

interface StorefrontShellProps {
  tone?: "dark" | "light";
  children: React.ReactNode;
}

export function StorefrontShell({
  tone = "light",
  children,
}: StorefrontShellProps) {
  return (
    <div
      className={
        tone === "dark"
          ? "flex min-h-screen flex-col bg-[#06080E] text-white"
          : "flex min-h-screen flex-col bg-[var(--color-gallery)] text-[var(--color-ink)]"
      }
    >
      <Navbar tone={tone} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
