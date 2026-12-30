import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMO_CATEGORIES } from "@/lib/data/demo-seed";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return { title: "Category" };
  return {
    title: cat.name,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <StorefrontShell tone="light">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
            Loading {category.name}...
          </div>
        }
      >
        <CatalogView lockedCategory={category} />
      </Suspense>
    </StorefrontShell>
  );
}
