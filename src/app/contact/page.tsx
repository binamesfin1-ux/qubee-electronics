"use client";

import Link from "next/link";
import { MapPin, Clock, Phone, Mail, ArrowUpRight, Settings2 } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { isWhatsAppConfigured } from "@/lib/format";

export default function ContactPage() {
  const { settings } = useStore();
  const { t } = useLanguage();
  const hasRealAddress =
    settings.address && !settings.address.toLowerCase().includes("configure street address");
  const hasRealHours =
    settings.business_hours && !settings.business_hours.toLowerCase().includes("configure official");
  const waReady = isWhatsAppConfigured(settings);

  return (
    <StorefrontShell tone="light">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
            {t.contactPage.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-5xl">
            {t.contactPage.titlePrefix} {settings.business_name}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-500">
            {t.contactPage.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[var(--shadow-card)] sm:p-10">
            <h2 className="font-display text-2xl font-semibold text-[#0B0F19]">
              {t.contactPage.storeInfoTitle}
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <MapPin className="h-5 w-5 text-[#2563EB]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.contactPage.addressLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-[#0B0F19]">
                  {hasRealAddress
                    ? `${settings.address}, ${settings.city}, ${settings.country}`
                    : `${t.common.cityCountry} — ${t.contactPage.addressPending}`}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <Clock className="h-5 w-5 text-[#2563EB]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.contactPage.hoursLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-[#0B0F19]">
                  {hasRealHours ? settings.business_hours : t.contactPage.hoursPending}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <Phone className="h-5 w-5 text-[#2563EB]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.contactPage.phonesLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-[#0B0F19]">
                  {settings.phone_primary || t.contactPage.notConfigured}
                </p>
                {settings.phone_secondary && (
                  <p className="mt-0.5 text-sm text-slate-600">{settings.phone_secondary}</p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <Mail className="h-5 w-5 text-[#2563EB]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.contactPage.emailLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-[#0B0F19]">
                  {settings.email || t.contactPage.notConfigured}
                </p>
              </div>
            </div>

            {settings.google_maps_url && (
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-[#0B0F19] hover:bg-slate-50"
              >
                {t.contactPage.openMaps} <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-[#06080E] p-7 text-white sm:p-10">
            <div>
              <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                {t.contactPage.waBadge}
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold">
                {t.contactPage.waTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {t.contactPage.waSub}
              </p>

              {!waReady && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs text-amber-100">
                  <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p>
                    {t.contactPage.waUnconfigured}{" "}
                    <Link href="/admin/settings" className="font-semibold underline">
                      {t.contactPage.adminSettings}
                    </Link>
                    .
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <WhatsAppButton
                variant="dark"
                size="lg"
                fullWidth
                label={t.contactPage.startConsultation}
              />
              <Link
                href="/products"
                className="flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white hover:bg-white/10"
              >
                {t.contactPage.browseFirst}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
