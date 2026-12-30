"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  Scale,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Info,
  Package,
  ArrowLeft,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  getTranslatedCategory,
  getTranslatedCondition,
  getTranslatedStock,
} from "@/lib/i18n/translations";
import {
  SPEC_FIELDS_BY_TYPE,
  formatETB,
  getConditionMeta,
  getStockMeta,
} from "@/lib/format";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ProductCard } from "@/components/storefront/ProductCard";
import { cn } from "@/lib/cn";

export function ProductDetailClient({ slug }: { slug: string }) {
  const {
    products,
    isHydrated,
    isWishlisted,
    toggleWishlist,
    isCompared,
    toggleCompare,
    recordProductView,
    recentlyViewedIds,
  } = useStore();
  const { t } = useLanguage();

  const product = products.find((p) => p.slug === slug);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    setActiveImgIdx(0);
    if (product?.id) {
      recordProductView(product.id);
    }
  }, [product?.id, recordProductView]);

  if (!isHydrated && !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-[480px] animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-28 text-center">
        <Package className="h-10 w-10 text-slate-300" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-[#0B0F19]">
          {t.product.notFoundTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {t.product.notFoundSub}
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> {t.product.backCatalog}
        </Link>
      </div>
    );
  }

  const cond = getConditionMeta(product.condition);
  const condLabel = getTranslatedCondition(t, product.condition);
  const stock = getStockMeta(product.stock_status);
  const stockLabel = getTranslatedStock(t, product.stock_status);
  const catLabel = getTranslatedCategory(t, product.category_slug, {
    name: product.category_name,
    short_name: product.category_name,
    description: "",
  }).name;
  const wished = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "fallback", product_id: product.id, url: "/images/prod-hp-elitebook.jpg", alt: product.name, is_primary: true, sort_order: 0 }];
  const activeImg = images[activeImgIdx] || images[0];

  const specDefs = SPEC_FIELDS_BY_TYPE[product.product_type] || [];
  const related = products
    .filter(
      (p) =>
        p.is_published &&
        p.id !== product.id &&
        (p.category_slug === product.category_slug || p.brand_name === product.brand_name)
    )
    .slice(0, 4);

  const recentlyViewed = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.is_published))
    .slice(0, 4);

  const hasSavings =
    product.original_price_etb !== null &&
    product.original_price_etb > product.price_etb;

  const isUsed = product.condition === "dubai_used" || product.condition === "refurbished";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference_id,
    brand: { "@type": "Brand", name: product.brand_name },
    description: product.short_description,
    image: images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "ETB",
      price: product.price_etb,
      availability:
        product.stock_status === "available"
          ? "https://schema.org/InStock"
          : product.stock_status === "reserved"
            ? "https://schema.org/LimitedAvailability"
            : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="pb-24 lg:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0B0F19]">{t.nav.home}</Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <Link href="/products" className="hover:text-[#0B0F19]">{t.nav.catalog}</Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <Link href={`/category/${product.category_slug}`} className="hover:text-[#0B0F19]">
            {catLabel}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <span className="font-medium text-[#0B0F19] truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200/80 bg-[#F1F4F8]">
              <img
                src={activeImg.url}
                alt={activeImg.alt || product.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md", cond.className)}>
                  {condLabel}
                </span>
                {product.is_demo && (
                  <span className="rounded-full border border-slate-300/80 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur-md">
                    {t.common.demoSample}
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={cn(
                      "relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                      idx === activeImgIdx
                        ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                        : "border-slate-200 opacity-75 hover:opacity-100"
                    )}
                  >
                    <img src={img.url} alt={img.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2563EB]">
                    {product.brand_name}
                  </span>
                  <span className="font-mono-num text-[11px] font-medium text-slate-400">
                    REF: {product.reference_id}
                  </span>
                </div>
                <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#0B0F19] sm:text-3xl">
                  {product.name}
                </h1>
                <p className="mt-1 text-sm text-slate-500">{product.model}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold", stock.badgeClass)}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", stock.dotColor)} />
                  {stockLabel}
                </span>
                <span className={cn("inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold", cond.className)}>
                  {condLabel}
                </span>
                {product.quantity > 0 && product.stock_status === "available" && (
                  <span className="text-xs text-slate-500">
                    · {product.quantity} {t.product.unitsListed}
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
                {hasSavings && (
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-mono-num text-sm text-slate-400 line-through">
                      {formatETB(product.original_price_etb!)}
                    </span>
                    <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold text-white">
                      {t.common.save} {formatETB(product.original_price_etb! - product.price_etb)}
                    </span>
                  </div>
                )}
                <p className="font-mono-num text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
                  {formatETB(product.price_etb)}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  {product.is_negotiable ? t.product.negotiableNote : t.product.fixedNote}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                {product.short_description}
              </p>

              <div className="space-y-2.5">
                <WhatsAppButton
                  product={product}
                  inquiryType="product"
                  size="lg"
                  fullWidth
                  label={
                    product.stock_status === "sold"
                      ? t.common.askSimilar
                      : t.common.inquireWa
                  }
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <WhatsAppButton
                    product={product}
                    inquiryType="availability"
                    variant="outline"
                    size="sm"
                    label={t.common.checkStock}
                  />
                  {product.is_negotiable ? (
                    <WhatsAppButton
                      product={product}
                      inquiryType="negotiation"
                      variant="outline"
                      size="sm"
                      label={t.common.negotiate}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors",
                        compared
                          ? "border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB]"
                          : "border-slate-200 bg-white text-[#0B0F19] hover:bg-slate-50"
                      )}
                    >
                      <Scale className="h-3.5 w-3.5" />
                      {compared ? t.product.comparing : t.product.compare}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-semibold transition-colors",
                    wished ? "text-rose-600" : "text-slate-600 hover:text-[#0B0F19]"
                  )}
                >
                  <Heart className={cn("h-4 w-4", wished && "fill-current")} />
                  {wished ? t.product.savedWishlist : t.product.saveWishlist}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-semibold transition-colors",
                    compared ? "text-[#2563EB]" : "text-slate-600 hover:text-[#0B0F19]"
                  )}
                >
                  <Scale className="h-4 w-4" />
                  {compared ? t.product.inCompare : t.product.addCompare}
                </button>
              </div>

              {product.warranty_info ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">{t.product.warrantyTitle}</p>
                    <p className="mt-0.5 text-emerald-800">{product.warranty_info}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <p>{t.product.warrantyMissing}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {isUsed && (
          <section className="mt-12 rounded-3xl border border-amber-200/80 bg-amber-50/50 p-6 sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0B0F19]">
                    {t.product.preownedTitle} ({condLabel})
                  </h2>
                  <p className="text-xs text-slate-600">{t.product.preownedSub}</p>
                </div>
              </div>
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                  product.condition_details?.inspection_verified
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-300 bg-amber-100/80 text-amber-900"
                )}
              >
                {product.condition_details?.inspection_verified ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> {t.product.inspectionVerified}
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3.5 w-3.5" /> {t.product.inspectionPending}
                  </>
                )}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t.product.cosmetic, value: product.condition_details?.cosmetic_grade },
                { label: t.product.functional, value: product.condition_details?.functional_condition },
                { label: t.product.battery, value: product.condition_details?.battery_health },
                { label: t.product.defects, value: product.condition_details?.known_defects },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-amber-200/70 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#0B0F19]">
                    {item.value || t.product.notVerified}
                  </p>
                </div>
              ))}
            </div>

            {product.condition_details?.included_accessories &&
              product.condition_details.included_accessories.length > 0 && (
                <div className="mt-4 rounded-2xl border border-amber-200/70 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {t.product.includedAccessories}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.condition_details.included_accessories.map((acc) => (
                      <span
                        key={acc}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {acc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            {product.condition_details?.inspection_notes && (
              <p className="mt-4 text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-800">{t.product.notesLabel}</strong>{" "}
                {product.condition_details.inspection_notes}
              </p>
            )}
          </section>
        )}

        <section className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="font-display text-xl font-semibold text-[#0B0F19]">
              {t.product.specsTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{t.product.specsSub}</p>
            <div className="mt-6 divide-y divide-slate-100">
              {specDefs.map((def) => {
                const value = product.specs?.[def.key];
                return (
                  <div key={def.key} className="grid grid-cols-12 gap-3 py-3 text-sm">
                    <span className="col-span-5 text-slate-500 sm:col-span-4">
                      {def.label}
                    </span>
                    <span
                      className={cn(
                        "col-span-7 sm:col-span-8",
                        value ? "font-medium text-[#0B0F19]" : "italic text-slate-400"
                      )}
                    >
                      {value || t.product.notSpecified}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <h2 className="font-display text-xl font-semibold text-[#0B0F19]">
                {t.product.overviewTitle}
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-[#0B0F19] p-6 text-white sm:p-7">
              <h3 className="font-display text-lg font-semibold">
                {t.product.questionsTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                <span className="font-mono font-semibold text-sky-300">
                  {product.reference_id}
                </span>{" "}
                — {t.product.questionsSub}
              </p>
              <div className="mt-5">
                <WhatsAppButton product={product} variant="dark" fullWidth />
              </div>
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-display text-2xl font-semibold text-[#0B0F19]">
              {t.product.relatedTitle}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {recentlyViewed.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-display text-2xl font-semibold text-[#0B0F19]">
              {t.product.recentTitle}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyViewed.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-slate-500">
              {product.name}
            </p>
            <p className="font-mono-num text-base font-semibold text-[#0B0F19]">
              {formatETB(product.price_etb)}
            </p>
          </div>
          <WhatsAppButton product={product} size="sm" label={t.common.inquire} className="shrink-0 px-5 py-2.5" />
        </div>
      </div>
    </div>
  );
}
