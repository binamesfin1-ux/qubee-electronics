import { Suspense } from "react";
import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";

export const metadata: Metadata = {
  title: "Product Marketplace",
  description:
    "Search and filter brand-new and Dubai-used laptops, gaming PCs, monitors, printers, SSDs, and computer accessories in Addis Ababa.",
};

export default function ProductsPage() {
  return (
    <StorefrontShell tone="light">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
            Loading catalog...
          </div>
        }
      >
        <CatalogView />
      </Suspense>
    </StorefrontShell>
  );
}
