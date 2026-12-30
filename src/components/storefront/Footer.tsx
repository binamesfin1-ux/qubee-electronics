"use client";

import Link from "next/link";
import { MapPin, Clock, Phone, Mail, ArrowUpRight, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTranslatedCategory } from "@/lib/i18n/translations";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export function Footer() {
  const { categories, settings } = useStore();
  const { t } = useLanguage();
  const hasRealAddress =
    settings.address && !settings.address.toLowerCase().includes("configure street address");
  const hasRealHours =
    settings.business_hours && !settings.business_hours.toLowerCase().includes("configure official");

  return (
    <footer className="border-t border-white/[0.08] bg-[#06080E] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex">
              <BrandMark variant="dark" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              {t.footer.description}
            </p>
            <div className="pt-1">
              <WhatsAppButton
                variant="dark"
                size="md"
                label={t.footer.ctaLabel}
              />
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              {t.footer.demoNotice}
            </p>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200">
              {t.footer.hardwareCategories}
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {categories.slice(0, 7).map((cat) => {
                const ct = getTranslatedCategory(t, cat.slug, cat);
                return (
                  <li key={cat.id}>
                    <Link
                      href={`/category/${cat.slug}`}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {ct.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200">
              {t.footer.explore}
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li>
                <Link href="/products" className="text-slate-400 hover:text-white transition-colors">
                  {t.footer.allProducts}
                </Link>
              </li>
              <li>
                <Link
                  href="/products?condition=brand_new"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {t.footer.brandNewUnits}
                </Link>
              </li>
              <li>
                <Link
                  href="/products?condition=dubai_used"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {t.footer.dubaiUsedSelection}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="text-slate-400 hover:text-white transition-colors">
                  {t.footer.compareModels}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-slate-400 hover:text-white transition-colors">
                  {t.footer.savedWishlist}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition-colors">
                  {t.footer.storeContact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200">
              {t.footer.showroom} — {t.common.cityCountry.split(",")[0]}
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>
                  {hasRealAddress
                    ? `${settings.address}, ${settings.city}, ${settings.country}`
                    : `${t.common.cityCountry} (${t.footer.addressPending})`}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>
                  {hasRealHours ? settings.business_hours : t.footer.hoursPending}
                </span>
              </li>
              {settings.phone_primary && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                  <a href={`tel:${settings.phone_primary}`} className="hover:text-white">
                    {settings.phone_primary}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>

            {settings.google_maps_url && (
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
              >
                {t.footer.openMaps} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.business_name}. {t.footer.pricesNote}
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/admin"
              prefetch={false}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.footer.ownerDashboard}
            </Link>
            <span className="text-slate-600">•</span>
            <span>{t.common.cityCountry}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
