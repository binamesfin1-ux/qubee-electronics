"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  Layers,
  BadgeCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTranslatedCategory } from "@/lib/i18n/translations";
import { ProductCard } from "@/components/storefront/ProductCard";
import { HardwareMatchmaker } from "@/components/storefront/HardwareMatchmaker";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { formatETB } from "@/lib/format";

const fadeUp = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

const PILLAR_ICONS = [ShieldCheck, SlidersHorizontal, MessageCircle, Layers];

export function HomeExperience() {
  const { products, categories, settings } = useStore();
  const { t } = useLanguage();

  const published = products.filter((p) => p.is_published);
  const available = published.filter((p) => p.stock_status === "available");
  const featured = published.filter((p) => p.is_featured && p.stock_status !== "sold").slice(0, 6);
  const brandNew = published.filter((p) => p.condition === "brand_new" && p.stock_status !== "sold");
  const dubaiUsed = published.filter((p) => p.condition === "dubai_used" && p.stock_status !== "sold");
  const gaming = published.filter((p) => p.category_slug === "gaming-laptops" && p.stock_status !== "sold");
  const officeHardware = published
    .filter((p) =>
      ["desktop-computers", "monitors", "printers", "storage-devices"].includes(p.category_slug)
    )
    .slice(0, 4);
  const realDeals = published.filter(
    (p) =>
      p.stock_status === "available" &&
      p.original_price_etb !== null &&
      p.original_price_etb > p.price_etb
  );

  const hasRealAddress =
    settings.address && !settings.address.toLowerCase().includes("configure street address");
  const hasRealHours =
    settings.business_hours && !settings.business_hours.toLowerCase().includes("configure official");

  const flagshipHeroProduct =
    published.find((p) => p.reference_id === "QB-AP-MBP14") || featured[0];

  return (
    <div className="overflow-x-clip">
      {/* 1. CINEMATIC DARK HERO */}
      <section className="relative overflow-hidden bg-[#06080E] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[-10%] h-[640px] w-[640px] rounded-full bg-[#0EA5E9]/16 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-160px] left-[-10%] h-[500px] w-[500px] rounded-full bg-[#2563EB]/14 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-[11.5px] font-medium text-slate-200 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38BDF8]" />
                <span>{t.hero.eyebrow}</span>
              </div>

              <h1 className="font-display text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-[54px] lg:text-[62px]">
                {t.hero.titleLine1}{" "}
                <span className="bg-gradient-to-r from-white via-sky-200 to-sky-400 bg-clip-text text-transparent">
                  {t.hero.titleHighlight}
                </span>
              </h1>

              <p className="max-w-xl text-[15.5px] leading-relaxed text-slate-300/90 sm:text-[17px]">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#06080E] shadow-lg shadow-white/5 transition-all hover:bg-sky-50 hover:shadow-sky-400/20 active:scale-[0.98]"
                >
                  {t.hero.exploreCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#finder"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-400/10 px-5 py-3.5 text-sm font-semibold text-sky-200 backdrop-blur-md transition-colors hover:bg-sky-400/20 hover:text-white"
                >
                  <Sparkles className="h-4 w-4" />
                  {t.hero.matchmakerJump}
                </a>
                <WhatsAppButton
                  variant="ghost"
                  size="lg"
                  label={t.hero.whatsappCta}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-7 sm:max-w-md">
                <div>
                  <p className="font-mono-num text-2xl font-semibold text-white">
                    {available.length}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">
                    {t.hero.statAvailable}
                  </p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-semibold text-white">
                    {brandNew.length}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">
                    {t.hero.statBrandNew}
                  </p>
                </div>
                <div>
                  <p className="font-mono-num text-2xl font-semibold text-white">
                    {dubaiUsed.length}
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">
                    {t.hero.statDubaiUsed}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-6"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-[#06080E] shadow-[0_30px_100px_-20px_rgba(14,165,233,0.22)]">
                <img
                  src="/images/hero-laptop.jpg"
                  alt="Qubee Electronics precision machined aluminum laptop"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080E]/70 via-transparent to-transparent"
                />

                {flagshipHeroProduct && (
                  <Link
                    href={`/products/${flagshipHeroProduct.slug}`}
                    className="group absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0B0F19]/80 px-4 py-3 backdrop-blur-xl transition-colors hover:border-sky-400/40 sm:bottom-5 sm:left-5 sm:right-5"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-400">
                        {t.hero.featuredTag}
                        {flagshipHeroProduct.is_demo ? ` · ${t.hero.demoTag}` : ""}
                      </p>
                      <p className="truncate font-display text-sm font-semibold text-white sm:text-[15px]">
                        {flagshipHeroProduct.name}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono-num text-sm font-semibold text-white">
                        {formatETB(flagshipHeroProduct.price_etb)}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-sky-400 group-hover:text-[#06080E]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 1B. SMART HARDWARE MATCHMAKER */}
      <HardwareMatchmaker />

      {/* 2. SHOP BY CATEGORY */}
      <section className="bg-[#F6F7FA] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
                {t.sections.categoryEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
                {t.sections.categoryTitle}
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B0F19] transition-colors hover:text-[#2563EB]"
            >
              {t.sections.browseFull} <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => {
              const count = published.filter((p) => p.category_slug === cat.slug).length;
              const ct = getTranslatedCategory(t, cat.slug, cat);
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.24) }}
                >
                  <Link
                    href={`/category/${cat.slug}`}
                    className="group relative flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]"
                  >
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F1F4F8]">
                      <img
                        src={cat.image_url}
                        alt={ct.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate font-display text-[16px] font-semibold text-[#0B0F19] group-hover:text-[#2563EB] transition-colors">
                          {ct.name}
                        </h3>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {ct.description}
                      </p>
                      <p className="mt-2 font-mono-num text-[11px] font-medium text-slate-400">
                        {count} {count === 1 ? t.common.item : t.common.items}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED SHOWCASE */}
      <section className="border-t border-slate-200/70 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
                {t.sections.featuredEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
                {t.sections.featuredTitle}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-500">
                {t.sections.featuredSub}
              </p>
            </div>
            <Link
              href="/products?sort=popular"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B0F19] transition-colors hover:bg-slate-50"
            >
              {t.sections.viewFeatured} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. BRAND NEW VS. DUBAI USED */}
      <section className="relative overflow-hidden bg-[#06080E] py-20 text-white lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-50"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-12 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-400">
              {t.sections.tierEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t.sections.tierTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-[15.5px]">
              {t.sections.tierSub}
            </p>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div
              {...fadeUp}
              className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0B0F19]"
            >
              <img
                src="/images/brand-new-showcase.jpg"
                alt={t.sections.brandNewTitle}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06080E] via-[#06080E]/50 to-transparent" />
              <div className="relative p-7 sm:p-9">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                  <Sparkles className="h-3 w-3" /> {t.sections.brandNewBadge}
                </span>
              </div>
              <div className="relative p-7 sm:p-9">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {t.sections.brandNewTitle}
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-300">
                  {t.sections.brandNewSub}
                </p>
                <div className="mt-6 flex items-center justify-between gap-4">
                  <span className="font-mono-num text-xs text-slate-400">
                    {brandNew.length} {t.sections.listingsInCatalog}
                  </span>
                  <Link
                    href="/products?condition=brand_new"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#06080E] transition-colors hover:bg-sky-50"
                  >
                    {t.sections.shopBrandNew} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>

            <motion.div
              {...fadeUp}
              className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0B0F19]"
            >
              <img
                src="/images/prod-thinkpad.jpg"
                alt={t.sections.dubaiUsedTitle}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#0E1628]/90 via-[#0B0F19]/85 to-[#06080E]" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/12 blur-[90px]"
              />
              <div className="relative p-7 sm:p-9">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200 backdrop-blur-md">
                  <BadgeCheck className="h-3 w-3" /> {t.sections.dubaiUsedBadge}
                </span>
              </div>
              <div className="relative p-7 sm:p-9">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {t.sections.dubaiUsedTitle}
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-300">
                  {t.sections.dubaiUsedSub}
                </p>
                <div className="mt-6 flex items-center justify-between gap-4">
                  <span className="font-mono-num text-xs text-slate-400">
                    {dubaiUsed.length} {t.sections.listingsInCatalog}
                  </span>
                  <Link
                    href="/products?condition=dubai_used"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#06080E]"
                  >
                    {t.sections.exploreDubaiUsed} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. GAMING SPOTLIGHT */}
      <section className="relative overflow-hidden border-t border-white/[0.06] bg-[#0B0F19] py-20 text-white lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#0EA5E9]/10 blur-[120px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-400">
                {t.sections.gamingEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {t.sections.gamingTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                {t.sections.gamingSub}
              </p>
            </div>
            <Link
              href="/category/gaming-laptops"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-400 px-5 py-2.5 text-xs font-semibold text-[#06080E] transition-colors hover:bg-sky-300"
            >
              {t.sections.viewGaming} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {gaming.map((product) => (
              <ProductCard key={product.id} product={product} surface="dark" />
            ))}
            <Link
              href="/products?graphics=RTX"
              className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#101829] p-7 transition-all hover:border-sky-400/40"
            >
              <img
                src="/images/prod-gaming-laptop.jpg"
                alt={t.sections.gpuFilterTitle}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="relative">
                <span className="inline-flex rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-sky-300">
                  {t.sections.gpuFilterBadge}
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                  {t.sections.gpuFilterTitle}
                </h3>
              </div>
              <div className="relative flex items-center gap-2 text-sm font-semibold text-sky-300 group-hover:text-white">
                {t.sections.gpuFilterCta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. DESKTOPS, MONITORS, PRINTERS & STORAGE */}
      <section className="bg-[#F6F7FA] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
                {t.sections.officeEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
                {t.sections.officeTitle}
              </h2>
            </div>
            <Link
              href="/category/desktop-computers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B0F19] hover:text-[#2563EB]"
            >
              {t.sections.exploreOffice} <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {officeHardware.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. FEATURED DEALS */}
      {realDeals.length > 0 && (
        <section className="border-t border-slate-200/70 bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              {...fadeUp}
              className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
                  {t.sections.dealsEyebrow}
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
                  {t.sections.dealsTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {t.sections.dealsSub}
                </p>
              </div>
              <Link
                href="/products?sort=price_asc"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B0F19] hover:text-[#2563EB]"
              >
                {t.sections.sortLowest} <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {realDeals.slice(0, 3).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. WHY CHOOSE QUBEE ELECTRONICS */}
      <section className="border-t border-slate-200/80 bg-[#F6F7FA] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-12 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
              {t.sections.whyEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
              {t.sections.whyTitle}
            </h2>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.sections.pillars.map((item, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <motion.div
                  key={item.title}
                  {...fadeUp}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[var(--shadow-card)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B0F19] text-sky-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-[17px] font-semibold text-[#0B0F19]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. PHYSICAL SHOWROOM & WHATSAPP CONTACT */}
      <section className="relative overflow-hidden bg-[#06080E] py-20 text-white lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-[#2563EB]/16 blur-[140px]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B0F19] p-8 sm:p-12 lg:p-16">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-400">
                  {t.sections.ctaEyebrow}
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.08]">
                  {t.sections.ctaTitle}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-[15.5px]">
                  {t.sections.ctaSub}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <WhatsAppButton variant="dark" size="lg" label={t.common.inquireWa} />
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    {t.sections.storeDetails}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {t.sections.locationLabel}
                      </p>
                      <p className="mt-1 text-sm text-white">
                        {hasRealAddress
                          ? `${settings.address}, ${settings.city}, ${settings.country}`
                          : `${t.common.cityCountry} (${t.sections.addressPending})`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 border-t border-white/[0.08] pt-4">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {t.sections.hoursLabel}
                      </p>
                      <p className="mt-1 text-sm text-white">
                        {hasRealHours ? settings.business_hours : t.sections.hoursPending}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 border-t border-white/[0.08] pt-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {t.sections.flowLabel}
                      </p>
                      <p className="mt-1 text-sm text-slate-300">
                        {t.sections.flowText}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
