"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  Menu,
  Scale,
  Search,
  ShieldCheck,
  X,
  ArrowRight,
  Laptop,
  Monitor,
  Printer,
  HardDrive,
  Cpu,
  Zap,
  Gamepad2,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LanguageSwitcher } from "@/components/storefront/LanguageSwitcher";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { cn } from "@/lib/cn";
import { formatETB, getPrimaryImage } from "@/lib/format";
import { getTranslatedCategory, getTranslatedCondition } from "@/lib/i18n/translations";

interface NavbarProps {
  tone?: "dark" | "light";
}

function getCategoryIcon(slug: string) {
  switch (slug) {
    case "business-laptops":
      return Briefcase;
    case "student-laptops":
      return GraduationCap;
    case "gaming-laptops":
      return Gamepad2;
    case "desktop-computers":
      return Cpu;
    case "monitors":
      return Monitor;
    case "printers":
      return Printer;
    case "storage-devices":
      return HardDrive;
    case "chargers-accessories":
      return Zap;
    default:
      return Laptop;
  }
}

export function Navbar({ tone = "light" }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { categories, products, wishlistIds, compareIds, promotions, settings } = useStore();
  const { t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isDark = tone === "dark";
  const activeAnnouncement = promotions.find(
    (p) => p.is_active && p.placement === "announcement_bar"
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setCatMenuOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !searchOpen) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setCatMenuOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  const searchResults = searchQuery.trim()
    ? products
        .filter((p) => {
          if (!p.is_published) return false;
          const terms = searchQuery.toLowerCase().trim().split(/\s+/);
          const hay = `${p.name} ${p.brand_name} ${p.model} ${p.category_name} ${p.reference_id} ${Object.values(p.specs).join(" ")}`.toLowerCase();
          return terms.every((t) => hay.includes(t));
        })
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      {settings.show_demo_banner && activeAnnouncement && (
        <div
          className={cn(
            "relative z-50 border-b text-xs",
            isDark
              ? "border-white/[0.08] bg-[#0B1120] text-slate-300"
              : "border-slate-200 bg-[#0B0F19] text-slate-200"
          )}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2 text-center sm:px-6">
            <span className="hidden shrink-0 rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300 sm:inline-block">
              {t.announcement.badge}
            </span>
            <p className="truncate text-[11.5px] sm:text-xs">
              {t.announcement.text}
            </p>
            <Link
              href="/admin/settings"
              className="hidden shrink-0 text-[11px] font-semibold text-sky-300 underline-offset-2 hover:underline md:inline-block"
            >
              {t.announcement.configure}
            </Link>
          </div>
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-300",
          isDark
            ? scrolled
              ? "border-b border-white/[0.08] bg-[#06080E]/85 backdrop-blur-xl"
              : "border-b border-transparent bg-[#06080E]/55 backdrop-blur-md"
            : scrolled
              ? "border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl"
              : "border-b border-slate-200/60 bg-white/80 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0 focus-visible:rounded-lg">
            <BrandMark variant={isDark ? "dark" : "light"} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            <Link
              href="/products"
              className={cn(
                "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                pathname === "/products"
                  ? isDark
                    ? "bg-white/10 text-white"
                    : "bg-slate-100 text-[#0B0F19]"
                  : isDark
                    ? "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0B0F19]"
              )}
            >
              {t.nav.catalog}
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setCatMenuOpen(true)}
              onMouseLeave={() => setCatMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatMenuOpen((o) => !o)}
                aria-expanded={catMenuOpen}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                  isDark
                    ? "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0B0F19]"
                )}
              >
                {t.nav.categories}
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    catMenuOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence>
                {catMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-1/2 top-full w-[620px] -translate-x-1/2 pt-2"
                  >
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
                      <div className="grid grid-cols-3 gap-1.5">
                        {categories.map((cat) => {
                          const Icon = getCategoryIcon(cat.slug);
                          const ct = getTranslatedCategory(t, cat.slug, cat);
                          return (
                            <Link
                              key={cat.id}
                              href={`/category/${cat.slug}`}
                              className="group flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-slate-50"
                            >
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors group-hover:border-[#2563EB]/30 group-hover:bg-[#2563EB]/10 group-hover:text-[#2563EB]">
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[13px] font-semibold text-[#0B0F19] group-hover:text-[#2563EB]">
                                  {ct.shortName}
                                </span>
                                <span className="block truncate text-[11px] text-slate-500">
                                  {ct.name}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 px-2 pt-3">
                        <span className="text-xs text-slate-500">
                          {t.nav.categoriesFooterHint}
                        </span>
                        <Link
                          href="/products"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          {t.nav.viewAll} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/products?condition=brand_new"
              className={cn(
                "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                isDark
                  ? "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0B0F19]"
              )}
            >
              {t.nav.brandNew}
            </Link>
            <Link
              href="/products?condition=dubai_used"
              className={cn(
                "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                isDark
                  ? "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0B0F19]"
              )}
            >
              {t.nav.dubaiUsed}
            </Link>
            <Link
              href="/category/gaming-laptops"
              className={cn(
                "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                isDark
                  ? "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0B0F19]"
              )}
            >
              {t.nav.gaming}
            </Link>
            <Link
              href="/contact"
              className={cn(
                "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                pathname === "/contact"
                  ? isDark
                    ? "bg-white/10 text-white"
                    : "bg-slate-100 text-[#0B0F19]"
                  : isDark
                    ? "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0B0F19]"
              )}
            >
              {t.nav.store}
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher variant={isDark ? "dark" : "light"} className="hidden md:inline-flex" />

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors sm:px-3",
                isDark
                  ? "border-white/10 bg-white/[0.05] text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-[#0B0F19]"
              )}
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">{t.nav.searchPlaceholder}</span>
              <kbd
                className={cn(
                  "hidden rounded border px-1.5 py-0.5 font-mono text-[10px] xl:inline",
                  isDark
                    ? "border-white/15 bg-white/5 text-slate-400"
                    : "border-slate-200 bg-white text-slate-400"
                )}
              >
                /
              </kbd>
            </button>

            <Link
              href="/compare"
              aria-label={`Compare products (${compareIds.length})`}
              className={cn(
                "relative hidden h-9 w-9 items-center justify-center rounded-xl border transition-colors sm:inline-flex",
                isDark
                  ? "border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0B0F19]"
              )}
            >
              <Scale className="h-4 w-4" />
              {compareIds.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                  {compareIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistIds.length})`}
              className={cn(
                "relative inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                isDark
                  ? "border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0B0F19]"
              )}
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0B0F19] px-1 text-[10px] font-bold text-white ring-1 ring-white/30">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/admin"
              prefetch={false}
              aria-label="Admin dashboard"
              title="Administration Dashboard"
              className={cn(
                "hidden h-9 w-9 items-center justify-center rounded-xl border transition-colors sm:inline-flex",
                isDark
                  ? "border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0B0F19]"
              )}
            >
              <ShieldCheck className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors lg:hidden",
                isDark
                  ? "border-white/10 bg-white/[0.05] text-white"
                  : "border-slate-200 bg-white text-[#0B0F19]"
              )}
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Instant Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-20 sm:pt-28">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 bg-[#06080E]/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.nav.searchFullPlaceholder}
                  className="flex-1 bg-transparent text-[15px] text-[#0B0F19] outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </form>

              <div className="max-h-[60vh] overflow-y-auto p-3">
                {searchQuery.trim() === "" ? (
                  <div className="p-3">
                    <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {t.nav.searchPopular}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {categories.slice(0, 6).map((c) => (
                        <Link
                          key={c.id}
                          href={`/category/${c.slug}`}
                          className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#2563EB]/40 hover:bg-[#2563EB]/5 hover:text-[#2563EB]"
                        >
                          {getTranslatedCategory(t, c.slug, c).name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="space-y-1">
                    {searchResults.map((p) => {
                      const img = getPrimaryImage(p);
                      return (
                        <Link
                          key={p.id}
                          href={`/products/${p.slug}`}
                          className="flex items-center gap-3.5 rounded-xl p-2.5 transition-colors hover:bg-slate-50"
                        >
                          <img
                            src={img.url}
                            alt={img.alt}
                            loading="lazy"
                            decoding="async"
                            className="h-14 w-16 shrink-0 rounded-lg bg-[#F1F4F8] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#0B0F19]">
                              {p.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {p.brand_name} · {getTranslatedCondition(t, p.condition)}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono-num text-sm font-semibold text-[#0B0F19]">
                            {formatETB(p.price_etb)}
                          </span>
                        </Link>
                      );
                    })}
                    <Link
                      href={`/products?q=${encodeURIComponent(searchQuery.trim())}`}
                      className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 py-2.5 text-xs font-semibold text-[#2563EB] hover:bg-slate-100"
                    >
                      {t.nav.searchViewAll} &ldquo;{searchQuery.trim()}&rdquo;
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      {t.nav.searchNoResults} &ldquo;{searchQuery.trim()}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {t.nav.searchTryHint}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[85] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#06080E]/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-[#0B0F19] text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <BrandMark variant="dark" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                  <span className="text-xs font-medium text-slate-300">{t.nav.languageLabel}</span>
                  <LanguageSwitcher variant="dark" />
                </div>

                <div className="space-y-1">
                  {[
                    { label: t.nav.home, href: "/" },
                    { label: t.nav.catalog, href: "/products" },
                    { label: t.nav.brandNew, href: "/products?condition=brand_new" },
                    { label: t.nav.dubaiUsed, href: "/products?condition=dubai_used" },
                    { label: t.nav.compare, href: `/compare` },
                    { label: t.nav.wishlist, href: `/wishlist` },
                    { label: t.nav.store, href: "/contact" },
                    { label: t.nav.admin, href: "/admin" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-medium text-slate-200 transition-colors hover:bg-white/[0.07] hover:text-white"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-slate-500" />
                    </Link>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-5">
                  <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    {t.nav.categories}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09]"
                      >
                        {getTranslatedCategory(t, cat.slug, cat).shortName}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 p-5">
                <WhatsAppButton
                  variant="dark"
                  fullWidth
                  label={t.common.inquireWa}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
