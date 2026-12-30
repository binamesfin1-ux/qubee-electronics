"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Scale, ArrowUpRight, MessageCircle } from "lucide-react";
import type { Product } from "@/types/database";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTranslatedCondition, getTranslatedStock } from "@/lib/i18n/translations";
import {
  formatETB,
  getConditionMeta,
  getHighlightSpecs,
  getPrimaryImage,
  getStockMeta,
} from "@/lib/format";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { cn } from "@/lib/cn";

interface ProductCardProps {
  product: Product;
  viewMode?: "grid" | "list";
  surface?: "light" | "dark";
}

export function ProductCard({
  product,
  viewMode = "grid",
  surface = "light",
}: ProductCardProps) {
  const { isWishlisted, toggleWishlist, isCompared, toggleCompare } = useStore();
  const { t } = useLanguage();
  const wished = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const img = getPrimaryImage(product);
  const cond = getConditionMeta(product.condition);
  const condLabel = getTranslatedCondition(t, product.condition);
  const stock = getStockMeta(product.stock_status);
  const stockLabel = getTranslatedStock(t, product.stock_status);
  const highlights = getHighlightSpecs(product);
  const isSold = product.stock_status === "sold";
  const isDark = surface === "dark";

  if (viewMode === "list") {
    return (
      <article
        className={cn(
          "group relative flex flex-col gap-5 overflow-hidden rounded-2xl border p-4 transition-all duration-300 sm:flex-row sm:items-center sm:p-5",
          isDark
            ? "border-white/10 bg-white/[0.04] hover:border-white/20"
            : "border-slate-200/80 bg-white shadow-[var(--shadow-card)] hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]",
          isSold && "opacity-75"
        )}
      >
        <Link
          href={`/products/${product.slug}`}
          className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[#F1F4F8] sm:w-56"
        >
          <img
            src={img.url}
            alt={img.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md",
                cond.className
              )}
            >
              {condLabel}
            </span>
          </div>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
            <span className={cn("font-semibold uppercase tracking-wider", isDark ? "text-sky-400" : "text-[#2563EB]")}>
              {product.brand_name}
            </span>
            <span className="text-slate-300">•</span>
            <span className={cn("inline-flex items-center gap-1.5 font-medium", isDark ? "text-slate-300" : "text-slate-600")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", stock.dotColor)} />
              {stockLabel}
            </span>
            {product.is_demo && (
              <>
                <span className="text-slate-300">•</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                  {t.common.demoSample}
                </span>
              </>
            )}
          </div>

          <Link href={`/products/${product.slug}`} className="group/title">
            <h3
              className={cn(
                "font-display text-lg font-semibold tracking-tight transition-colors group-hover/title:text-[#2563EB]",
                isDark ? "text-white" : "text-[#0B0F19]"
              )}
            >
              {product.name}
            </h3>
            <p className={cn("mt-1 line-clamp-2 text-sm", isDark ? "text-slate-400" : "text-slate-500")}>
              {product.short_description}
            </p>
          </Link>

          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {highlights.map((h) => (
                <span
                  key={h.label}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] font-medium",
                    isDark
                      ? "border-white/10 bg-white/5 text-slate-300"
                      : "border-slate-200/80 bg-slate-50 text-slate-600"
                  )}
                >
                  {h.value}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-start justify-between gap-3 border-t border-slate-100 pt-3 sm:w-48 sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="sm:text-right">
            {product.original_price_etb && product.original_price_etb > product.price_etb && (
              <p className="font-mono-num text-xs text-slate-400 line-through">
                {formatETB(product.original_price_etb)}
              </p>
            )}
            <p className={cn("font-mono-num text-xl font-semibold tracking-tight", isDark ? "text-white" : "text-[#0B0F19]")}>
              {formatETB(product.price_etb)}
            </p>
            <p className="text-[11px] text-slate-500">
              {product.is_negotiable ? t.common.negotiableStore : t.common.fixedPrice}
            </p>
          </div>

          <div className="flex w-full items-center gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wished ? t.product.savedWishlist : t.product.saveWishlist}
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                wished
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-[#0B0F19]"
              )}
            >
              <Heart className={cn("h-4 w-4", wished && "fill-current")} />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              aria-label={compared ? t.product.inCompare : t.product.addCompare}
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                compared
                  ? "border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB]"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-[#0B0F19]"
              )}
            >
              <Scale className="h-4 w-4" />
            </button>
            <WhatsAppButton
              product={product}
              inquiryType="product"
              size="sm"
              label={isSold ? t.common.sold : t.common.inquire}
              variant={isSold ? "outline" : "whatsapp"}
              className="flex-1 sm:flex-none"
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow duration-300",
        isDark
          ? "border-white/[0.09] bg-[#0D121F] hover:border-white/20 hover:shadow-2xl hover:shadow-sky-500/10"
          : "border-slate-200/80 bg-white shadow-[var(--shadow-card)] hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]",
        isSold && "opacity-75"
      )}
    >
      <div className={cn("relative aspect-[4/3] overflow-hidden", isDark ? "bg-[#111827]" : "bg-[#F1F4F8]")}>
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={img.url}
            alt={img.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide backdrop-blur-md",
              isDark ? cond.darkClassName : cond.className
            )}
          >
            {condLabel}
          </span>
          {product.original_price_etb && product.original_price_etb > product.price_etb && (
            <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
              {t.common.save}{" "}
              {Math.round(((product.original_price_etb - product.price_etb) / product.original_price_etb) * 100)}%
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wished ? t.product.savedWishlist : t.product.saveWishlist}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all",
              wished
                ? "border-rose-300 bg-rose-500 text-white shadow-sm"
                : isDark
                  ? "border-white/15 bg-[#06080E]/60 text-slate-200 hover:bg-white hover:text-[#0B0F19]"
                  : "border-white/80 bg-white/90 text-slate-600 shadow-sm hover:bg-white hover:text-rose-500"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", wished && "fill-current")} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={compared ? t.product.inCompare : t.product.addCompare}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all",
              compared
                ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
                : isDark
                  ? "border-white/15 bg-[#06080E]/60 text-slate-200 hover:bg-white hover:text-[#0B0F19]"
                  : "border-white/80 bg-white/90 text-slate-600 shadow-sm hover:bg-white hover:text-[#2563EB]"
            )}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
        </div>

        {isSold && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#0B0F19]/80 px-3 py-1.5 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
            {t.common.soldArchive}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
          <span
            className={cn(
              "font-semibold uppercase tracking-[0.14em]",
              isDark ? "text-sky-400" : "text-[#2563EB]"
            )}
          >
            {product.brand_name}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-medium",
              isDark ? "text-slate-400" : "text-slate-500"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", stock.dotColor)} />
            {stockLabel}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="group/title">
          <h3
            className={cn(
              "font-display text-[17px] font-semibold leading-snug tracking-tight transition-colors group-hover/title:text-[#2563EB]",
              isDark ? "text-white" : "text-[#0B0F19]"
            )}
          >
            {product.name}
          </h3>
        </Link>

        {highlights.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {highlights.map((h) => (
              <span
                key={h.label}
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[11px] font-medium leading-tight",
                  isDark
                    ? "border-white/[0.08] bg-white/[0.04] text-slate-300"
                    : "border-slate-200/80 bg-slate-50 text-slate-600"
                )}
              >
                {h.value}
              </span>
            ))}
          </div>
        )}

        <div
          className={cn(
            "mt-auto flex items-end justify-between gap-3 border-t pt-4 mt-5",
            isDark ? "border-white/[0.08]" : "border-slate-100"
          )}
        >
          <div className="min-w-0">
            {product.original_price_etb && product.original_price_etb > product.price_etb && (
              <p className="font-mono-num text-[11px] text-slate-400 line-through">
                {formatETB(product.original_price_etb)}
              </p>
            )}
            <p
              className={cn(
                "font-mono-num text-[17px] font-semibold tracking-tight sm:text-[18px]",
                isDark ? "text-white" : "text-[#0B0F19]"
              )}
            >
              {formatETB(product.price_etb)}
            </p>
            <p className={cn("text-[10.5px]", isDark ? "text-slate-500" : "text-slate-400")}>
              {product.is_negotiable ? t.common.negotiable : t.common.fixedPrice}
              {product.is_demo ? ` · ${t.common.demo}` : ""}
            </p>
          </div>

          <Link
            href={`/products/${product.slug}`}
            aria-label={`${t.common.view} ${product.name}`}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-all",
              isDark
                ? "bg-white/10 text-white hover:bg-white hover:text-[#0B0F19]"
                : "bg-[#0B0F19] text-white hover:bg-[#2563EB]"
            )}
          >
            {isSold ? t.common.details : t.common.view}
            {isSold ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <MessageCircle className="h-3 w-3 opacity-80" />
            )}
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
