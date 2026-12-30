"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Scale, X, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getPrimaryImage } from "@/lib/format";

export function CompareTray() {
  const pathname = usePathname();
  const { compareIds, products, toggleCompare, clearCompare } = useStore();
  const { t } = useLanguage();

  const hidden =
    compareIds.length === 0 ||
    pathname.startsWith("/admin") ||
    pathname === "/compare";

  const selected = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-24px)] max-w-2xl -translate-x-1/2"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0B0F19]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-xl">
            <div className="flex min-w-0 items-center gap-3">
              <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]/20 text-sky-400 sm:flex">
                <Scale className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {selected.map((p) => (
                  <div
                    key={p.id}
                    className="relative flex shrink-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] py-1 pl-1 pr-2"
                  >
                    <img
                      src={getPrimaryImage(p).url}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="h-7 w-9 rounded object-cover"
                    />
                    <span className="max-w-[96px] truncate text-xs font-medium text-slate-200 hidden sm:inline">
                      {p.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      aria-label={`Remove ${p.name} from compare`}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="hidden text-xs font-medium text-slate-400 hover:text-white sm:inline-block"
              >
                {t.common.clear}
              </button>
              <Link
                href="/compare"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                {t.comparePage.compareTrayBtn} ({selected.length})
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
