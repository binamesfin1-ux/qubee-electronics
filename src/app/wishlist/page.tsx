"use client";

import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ProductCard } from "@/components/storefront/ProductCard";

export default function WishlistPage() {
  const { wishlistIds, products } = useStore();
  const { t } = useLanguage();

  const saved = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.is_published));

  return (
    <StorefrontShell tone="light">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 border-b border-slate-200/80 pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
            {t.wishlistPage.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
            {t.wishlistPage.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {t.wishlistPage.subtitle}
          </p>
        </div>

        {saved.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-24 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-400">
              <Heart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-[#0B0F19]">
              {t.wishlistPage.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
              {t.wishlistPage.emptySub}
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
            >
              {t.wishlistPage.exploreCta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
