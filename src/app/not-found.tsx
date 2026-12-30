"use client";

import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <StorefrontShell tone="light">
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#2563EB]">
          {t.notFound.code}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0F19] sm:text-4xl">
          {t.notFound.title}
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          {t.notFound.subtitle}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B0F19] hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" /> {t.notFound.home}
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
          >
            <Search className="h-4 w-4" /> {t.notFound.browse}
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
