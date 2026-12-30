import type { Metadata } from "next";
import { DEMO_PRODUCTS } from "@/lib/data/demo-seed";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { formatETB } from "@/lib/format";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = DEMO_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: "Product Details" };
  return {
    title: `${product.name} — ${formatETB(product.price_etb)}`,
    description: product.short_description,
    openGraph: {
      title: product.name,
      description: product.short_description,
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <StorefrontShell tone="light">
      <ProductDetailClient slug={slug} />
    </StorefrontShell>
  );
}
