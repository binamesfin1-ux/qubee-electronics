"use client";

import { Globe } from "lucide-react";
import { LOCALES, type Locale } from "@/lib/i18n/translations";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/cn";

export function LanguageSwitcher({
  variant = "light",
  className,
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const { locale, setLocale } = useLanguage();
  const isDark = variant === "dark";

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl border p-0.5",
        isDark
          ? "border-white/10 bg-white/[0.05]"
          : "border-slate-200 bg-slate-100/80",
        className
      )}
    >
      <Globe
        className={cn(
          "ml-1.5 mr-0.5 hidden h-3.5 w-3.5 sm:block",
          isDark ? "text-slate-400" : "text-slate-500"
        )}
      />
      {LOCALES.map((loc) => {
        const active = locale === loc.code;
        return (
          <button
            key={loc.code}
            type="button"
            onClick={() => setLocale(loc.code as Locale)}
            title={loc.label}
            aria-pressed={active}
            className={cn(
              "rounded-lg px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer",
              active
                ? isDark
                  ? "bg-white text-[#06080E] shadow-sm"
                  : "bg-[#0B0F19] text-white shadow-sm"
                : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-[#0B0F19]"
            )}
          >
            {loc.short}
          </button>
        );
      })}
    </div>
  );
}
