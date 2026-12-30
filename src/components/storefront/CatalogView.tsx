"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Grid2x2,
  List,
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  PackageOpen,
} from "lucide-react";
import type { Category, ProductCondition, ProductFilterParams } from "@/types/database";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTranslatedCategory } from "@/lib/i18n/translations";
import { extractFacetOptions, filterAndSortProducts } from "@/lib/data/filter";
import { ProductCard } from "@/components/storefront/ProductCard";
import { cn } from "@/lib/cn";

interface CatalogViewProps {
  lockedCategory?: Category;
}

export function CatalogView({ lockedCategory }: CatalogViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, categories, isHydrated } = useStore();
  const { t } = useLanguage();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(
    lockedCategory?.slug || searchParams.get("category") || "all"
  );
  const [brand, setBrand] = useState(searchParams.get("brand") || "all");
  const [condition, setCondition] = useState<ProductCondition | "all">(
    (searchParams.get("condition") as ProductCondition | "all") || "all"
  );
  const [processor, setProcessor] = useState(searchParams.get("processor") || "all");
  const [ram, setRam] = useState(searchParams.get("ram") || "all");
  const [storage, setStorage] = useState(searchParams.get("storage") || "all");
  const [graphics, setGraphics] = useState(searchParams.get("graphics") || "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState<NonNullable<ProductFilterParams["sort"]>>(
    (searchParams.get("sort") as ProductFilterParams["sort"]) || "newest"
  );
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    if (!lockedCategory) {
      setCategory(searchParams.get("category") || "all");
    }
    setCondition(
      (searchParams.get("condition") as ProductCondition | "all") || "all"
    );
    setGraphics(searchParams.get("graphics") || "all");
    setSort((searchParams.get("sort") as ProductFilterParams["sort"]) || "newest");
  }, [searchParams, lockedCategory]);

  const scopeProducts = useMemo(
    () =>
      lockedCategory
        ? products.filter((p) => p.category_slug === lockedCategory.slug)
        : products,
    [products, lockedCategory]
  );

  const facets = useMemo(() => extractFacetOptions(scopeProducts), [scopeProducts]);

  const showComputeSpecs =
    !lockedCategory ||
    lockedCategory.product_type === "laptop" ||
    lockedCategory.product_type === "desktop";
  const showStorageFilter =
    !lockedCategory ||
    ["laptop", "desktop", "storage", "component"].includes(lockedCategory.product_type);
  const showGraphicsFilter =
    !lockedCategory ||
    ["laptop", "desktop"].includes(lockedCategory.product_type);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        q: query,
        category: lockedCategory?.slug || category,
        brand,
        condition,
        status: inStockOnly ? "available" : "all",
        processor: showComputeSpecs ? processor : "all",
        ram: showComputeSpecs ? ram : "all",
        storage: showStorageFilter ? storage : "all",
        graphics: showGraphicsFilter ? graphics : "all",
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort,
      }),
    [
      products,
      query,
      lockedCategory,
      category,
      brand,
      condition,
      inStockOnly,
      showComputeSpecs,
      processor,
      ram,
      showStorageFilter,
      storage,
      showGraphicsFilter,
      graphics,
      minPrice,
      maxPrice,
      sort,
    ]
  );

  const lockedCatT = lockedCategory
    ? getTranslatedCategory(t, lockedCategory.slug, lockedCategory)
    : null;

  const activeFilters: Array<{ label: string; clear: () => void }> = [];
  if (query.trim()) activeFilters.push({ label: `"${query.trim()}"`, clear: () => setQuery("") });
  if (!lockedCategory && category !== "all") {
    const found = categories.find((c) => c.slug === category);
    const catName = found ? getTranslatedCategory(t, found.slug, found).name : category;
    activeFilters.push({ label: catName, clear: () => setCategory("all") });
  }
  if (brand !== "all") activeFilters.push({ label: brand, clear: () => setBrand("all") });
  if (condition !== "all") {
    activeFilters.push({
      label:
        condition === "brand_new"
          ? t.common.brandNew
          : condition === "dubai_used"
            ? t.common.dubaiUsed
            : t.common.refurbished,
      clear: () => setCondition("all"),
    });
  }
  if (inStockOnly) activeFilters.push({ label: t.catalog.availableOnly, clear: () => setInStockOnly(false) });
  if (processor !== "all") activeFilters.push({ label: processor, clear: () => setProcessor("all") });
  if (ram !== "all") activeFilters.push({ label: `RAM: ${ram}`, clear: () => setRam("all") });
  if (storage !== "all") activeFilters.push({ label: `${t.catalog.storage}: ${storage}`, clear: () => setStorage("all") });
  if (graphics !== "all") activeFilters.push({ label: graphics, clear: () => setGraphics("all") });
  if (minPrice) activeFilters.push({ label: `${t.catalog.min} ETB ${Number(minPrice).toLocaleString()}`, clear: () => setMinPrice("") });
  if (maxPrice) activeFilters.push({ label: `${t.catalog.max} ETB ${Number(maxPrice).toLocaleString()}`, clear: () => setMaxPrice("") });

  const clearAll = () => {
    setQuery("");
    if (!lockedCategory) setCategory("all");
    setBrand("all");
    setCondition("all");
    setProcessor("all");
    setRam("all");
    setStorage("all");
    setGraphics("all");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    if (!lockedCategory) router.replace("/products", { scroll: false });
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          {t.catalog.condition}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[
            { value: "all", label: t.catalog.all },
            { value: "brand_new", label: t.common.brandNew },
            { value: "dubai_used", label: t.common.dubaiUsed },
            { value: "refurbished", label: t.common.refurbished },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCondition(opt.value as ProductCondition | "all")}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                condition === opt.value
                  ? "border-[#0B0F19] bg-[#0B0F19] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {!lockedCategory && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {t.catalog.category}
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                category === "all"
                  ? "bg-[#2563EB]/10 text-[#2563EB]"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              <span>{t.catalog.allCategories}</span>
              <span className="font-mono-num text-[11px] opacity-70">
                {products.filter((p) => p.is_published).length}
              </span>
            </button>
            {categories.map((cat) => {
              const count = products.filter(
                (p) => p.is_published && p.category_slug === cat.slug
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.slug)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                    category === cat.slug
                      ? "bg-[#2563EB]/10 text-[#2563EB]"
                      : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <span>{getTranslatedCategory(t, cat.slug, cat).name}</span>
                  <span className="font-mono-num text-[11px] opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5">
          <span className="text-xs font-medium text-slate-700">{t.catalog.availableOnly}</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-[#2563EB]"
          />
        </label>
      </div>

      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          {t.catalog.priceRange}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t.catalog.min}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono-num text-xs outline-none focus:border-[#2563EB]"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t.catalog.max}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono-num text-xs outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {facets.brands.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {t.catalog.brand}
          </h3>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            aria-label={t.catalog.brand}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#2563EB]"
          >
            <option value="all">{t.catalog.allBrands}</option>
            {facets.brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      )}

      {showComputeSpecs && facets.processors.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {t.catalog.processor}
          </h3>
          <select
            value={processor}
            onChange={(e) => setProcessor(e.target.value)}
            aria-label={t.catalog.processor}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#2563EB]"
          >
            <option value="all">{t.catalog.anyProcessor}</option>
            {facets.processors.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      )}

      {showComputeSpecs && facets.rams.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {t.catalog.ram}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {facets.rams.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRam(ram === r ? "all" : r)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  ram === r
                    ? "border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {showStorageFilter && facets.storages.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {t.catalog.storage}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {facets.storages.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStorage(storage === s ? "all" : s)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  storage === s
                    ? "border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {showGraphicsFilter && facets.graphics.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {t.catalog.graphics}
          </h3>
          <select
            value={graphics}
            onChange={(e) => setGraphics(e.target.value)}
            aria-label={t.catalog.graphics}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#2563EB]"
          >
            <option value="all">{t.catalog.anyGraphics}</option>
            {facets.graphics.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      )}

      {activeFilters.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.catalog.clearFilters}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex flex-col gap-3 border-b border-slate-200/80 pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
          {lockedCatT ? t.catalog.categoryEyebrow : t.catalog.marketplaceEyebrow}
        </p>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
              {lockedCatT ? lockedCatT.name : t.catalog.exploreTitle}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              {lockedCatT ? lockedCatT.description : t.catalog.exploreSub}
            </p>
          </div>
          <p className="shrink-0 font-mono-num text-xs font-medium text-slate-500">
            {t.catalog.showing}{" "}
            <span className="font-semibold text-[#0B0F19]">{filtered.length}</span>{" "}
            {filtered.length === 1 ? t.catalog.productSingular : t.catalog.productPlural}
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B0F19] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t.catalog.filtersBtn}
            {activeFilters.length > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] text-white">
                {activeFilters.length}
              </span>
            )}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as NonNullable<ProductFilterParams["sort"]>)}
            aria-label="Sort products"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B0F19] outline-none focus:border-[#2563EB]"
          >
            <option value="newest">{t.catalog.sortNewest}</option>
            <option value="popular">{t.catalog.sortPopular}</option>
            <option value="price_asc">{t.catalog.sortPriceAsc}</option>
            <option value="price_desc">{t.catalog.sortPriceDesc}</option>
          </select>

          <div className="hidden items-center rounded-xl border border-slate-200 bg-white p-1 sm:flex">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-lg p-1.5 transition-colors",
                viewMode === "grid" ? "bg-[#0B0F19] text-white" : "text-slate-400 hover:text-slate-700"
              )}
            >
              <Grid2x2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={cn(
                "rounded-lg p-1.5 transition-colors",
                viewMode === "list" ? "bg-[#0B0F19] text-white" : "text-slate-400 hover:text-slate-700"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {activeFilters.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/25 bg-[#2563EB]/[0.06] px-3 py-1 text-xs font-medium text-[#1D4ED8] transition-colors hover:bg-[#2563EB]/15"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-slate-500 hover:text-[#0B0F19] underline-offset-2 hover:underline"
          >
            {t.common.clearAll}
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[var(--shadow-card)]">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#0B0F19]">
                <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
                {t.catalog.filtersTitle}
              </span>
              {activeFilters.length > 0 && (
                <span className="rounded-full bg-[#2563EB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                  {activeFilters.length} {t.catalog.active}
                </span>
              )}
            </div>
            {FilterPanel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {!isHydrated ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[370px] animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="aspect-[4/3] rounded-xl bg-slate-100" />
                  <div className="mt-4 h-4 w-1/3 rounded bg-slate-100" />
                  <div className="mt-2 h-5 w-3/4 rounded bg-slate-100" />
                  <div className="mt-6 h-8 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <PackageOpen className="h-7 w-7" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-[#0B0F19]">
                {t.catalog.emptyTitle}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                {t.catalog.emptySub}
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
              >
                <RotateCcw className="h-4 w-4" />
                {t.catalog.resetFilters}
              </button>
            </div>
          ) : (
            <div
              className={cn(
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-4"
              )}
            >
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} viewMode={viewMode} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-[85] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="absolute inset-0 bg-[#06080E]/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 bottom-0 flex max-h-[86vh] flex-col rounded-t-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-[#0B0F19]">
                  {t.catalog.filterModalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label={t.common.close}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">{FilterPanel}</div>
              <div className="border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full rounded-xl bg-[#0B0F19] py-3 text-sm font-semibold text-white"
                >
                  {t.catalog.showResults} ({filtered.length})
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
