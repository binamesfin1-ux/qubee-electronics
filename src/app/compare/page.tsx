"use client";

import Link from "next/link";
import { Scale, X, ArrowRight, Plus } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTranslatedCondition, getTranslatedStock } from "@/lib/i18n/translations";
import {
  formatETB,
  getConditionMeta,
  getPrimaryImage,
  getStockMeta,
} from "@/lib/format";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { cn } from "@/lib/cn";

const COMPARE_ROWS: Array<{ label: string; key: string }> = [
  { label: "Processor", key: "processor" },
  { label: "Generation", key: "processor_generation" },
  { label: "RAM", key: "ram" },
  { label: "Storage / Capacity", key: "storage" },
  { label: "Graphics", key: "graphics" },
  { label: "Display Size", key: "display_size" },
  { label: "Resolution", key: "resolution" },
  { label: "Refresh Rate", key: "refresh_rate" },
  { label: "Operating System", key: "operating_system" },
  { label: "Ports / Connectivity", key: "ports" },
  { label: "Weight", key: "weight" },
];

export default function ComparePage() {
  const { compareIds, products, toggleCompare, clearCompare } = useStore();
  const { t } = useLanguage();

  const selected = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <StorefrontShell tone="light">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
              {t.comparePage.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
              {t.comparePage.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {t.comparePage.subtitle}
            </p>
          </div>
          {selected.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearCompare}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                {t.comparePage.clearAll}
              </button>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0F19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
              >
                <Plus className="h-3.5 w-3.5" /> {t.comparePage.addProduct}
              </Link>
            </div>
          )}
        </div>

        {selected.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-24 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Scale className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-[#0B0F19]">
              {t.comparePage.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
              {t.comparePage.emptySub}
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
            >
              {t.comparePage.browseCatalog} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="w-48 bg-slate-50/70 p-5 text-xs font-semibold uppercase tracking-wider text-slate-500 align-top">
                    {t.comparePage.specHeader}
                  </th>
                  {selected.map((p) => {
                    const img = getPrimaryImage(p);
                    const cond = getConditionMeta(p.condition);
                    const stock = getStockMeta(p.stock_status);
                    return (
                      <th key={p.id} className="min-w-[210px] border-l border-slate-100 p-5 align-top font-normal">
                        <div className="flex flex-col h-full">
                          <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-xl bg-[#F1F4F8]">
                            <img src={img.url} alt={img.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => toggleCompare(p.id)}
                              aria-label={`Remove ${p.name}`}
                              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow hover:bg-rose-500 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#2563EB]">
                            {p.brand_name}
                          </span>
                          <Link
                            href={`/products/${p.slug}`}
                            className="mt-0.5 font-display text-base font-semibold text-[#0B0F19] hover:text-[#2563EB]"
                          >
                            {p.name}
                          </Link>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", cond.className)}>
                              {getTranslatedCondition(t, p.condition)}
                            </span>
                            <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold", stock.badgeClass)}>
                              {getTranslatedStock(t, p.stock_status)}
                            </span>
                          </div>
                          <p className="mt-3 font-mono-num text-lg font-semibold text-[#0B0F19]">
                            {formatETB(p.price_etb)}
                          </p>
                          <div className="mt-3">
                            <WhatsAppButton product={p} size="sm" fullWidth label={t.common.inquire} />
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {COMPARE_ROWS.map((row) => {
                  const vals = selected.map((p) => {
                    if (row.key === "storage") return p.specs?.storage || p.specs?.capacity || "";
                    if (row.key === "ports") return p.specs?.ports || p.specs?.connectivity || "";
                    return p.specs?.[row.key] || "";
                  });
                  if (vals.every((v) => !v)) return null;
                  const distinct = new Set(vals.map((v) => v || "—")).size > 1;
                  return (
                    <tr key={row.key} className={cn(distinct && "bg-sky-50/40")}>
                      <td className="bg-slate-50/70 px-5 py-3.5 text-xs font-semibold text-slate-600">
                        {row.label}
                        {distinct && (
                          <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-[#2563EB]" title={t.comparePage.differsHint} />
                        )}
                      </td>
                      {vals.map((val, i) => (
                        <td
                          key={selected[i].id}
                          className={cn(
                            "border-l border-slate-100 px-5 py-3.5 text-xs",
                            val ? "font-medium text-[#0B0F19]" : "italic text-slate-400"
                          )}
                        >
                          {val || t.product.notSpecified}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr>
                  <td className="bg-slate-50/70 px-5 py-3.5 text-xs font-semibold text-slate-600">
                    {t.comparePage.negotiableRow}
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="border-l border-slate-100 px-5 py-3.5 text-xs font-medium text-[#0B0F19]">
                      {p.is_negotiable ? t.comparePage.yesWa : t.comparePage.fixedRow}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
