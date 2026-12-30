"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  GraduationCap,
  Gamepad2,
  Palette,
  Monitor,
  Sparkles,
  RotateCcw,
  ArrowUpRight,
  Scale,
  Check,
} from "lucide-react";
import type { Product } from "@/types/database";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { getTranslatedCondition } from "@/lib/i18n/translations";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { formatETB, getConditionMeta, getPrimaryImage } from "@/lib/format";
import { cn } from "@/lib/cn";

type Goal = "business" | "student" | "gaming" | "creative" | "office";
type Budget = "any" | "under70" | "mid" | "pro";
type CondPref = "any" | "brand_new" | "dubai_used";

interface MatchResult {
  product: Product;
  score: number;
  reasons: string[];
}

export function HardwareMatchmaker() {
  const { products, isCompared, toggleCompare } = useStore();
  const { t } = useLanguage();

  const [goal, setGoal] = useState<Goal>("business");
  const [budget, setBudget] = useState<Budget>("any");
  const [condPref, setCondPref] = useState<CondPref>("any");

  const goalOptions: Array<{ id: Goal; label: string; icon: typeof Briefcase }> = [
    { id: "business", label: t.matchmaker.goals.business, icon: Briefcase },
    { id: "student", label: t.matchmaker.goals.student, icon: GraduationCap },
    { id: "gaming", label: t.matchmaker.goals.gaming, icon: Gamepad2 },
    { id: "creative", label: t.matchmaker.goals.creative, icon: Palette },
    { id: "office", label: t.matchmaker.goals.office, icon: Monitor },
  ];

  const budgetOptions: Array<{ id: Budget; label: string }> = [
    { id: "any", label: t.matchmaker.budgets.any },
    { id: "under70", label: t.matchmaker.budgets.under70 },
    { id: "mid", label: t.matchmaker.budgets.mid },
    { id: "pro", label: t.matchmaker.budgets.pro },
  ];

  const conditionOptions: Array<{ id: CondPref; label: string }> = [
    { id: "any", label: t.matchmaker.conditions.any },
    { id: "brand_new", label: t.matchmaker.conditions.brand_new },
    { id: "dubai_used", label: t.matchmaker.conditions.dubai_used },
  ];

  const matches = useMemo<MatchResult[]>(() => {
    const active = products.filter(
      (p) => p.is_published && p.stock_status !== "sold"
    );

    const scored: MatchResult[] = active.map((p) => {
      let score = 50;
      const reasons: string[] = [];

      // Availability boost
      if (p.stock_status === "available") {
        score += 10;
      } else {
        score -= 10;
      }

      // Goal scoring
      const cat = p.category_slug;
      const gpu = (p.specs?.graphics || "").toLowerCase();
      const ram = (p.specs?.ram || "").toLowerCase();
      const proc = (p.specs?.processor || "").toLowerCase();

      if (goal === "business") {
        if (cat === "business-laptops") {
          score += 28;
          reasons.push(t.matchmaker.reasons.businessBuild);
        } else if (cat === "desktop-computers") {
          score += 14;
          reasons.push(t.matchmaker.reasons.officeWorkstation);
        } else if (cat === "student-laptops") {
          score += 10;
          reasons.push(t.matchmaker.reasons.portableProd);
        } else {
          score -= 18;
        }
      } else if (goal === "student") {
        if (cat === "student-laptops") {
          score += 28;
          reasons.push(t.matchmaker.reasons.campusReady);
        } else if (cat === "business-laptops") {
          score += 18;
          reasons.push(t.matchmaker.reasons.durableChassis);
        } else if (cat === "storage-devices") {
          score += 8;
          reasons.push(t.matchmaker.reasons.fastUpgrade);
        } else {
          score -= 18;
        }
      } else if (goal === "gaming") {
        if (cat === "gaming-laptops") {
          score += 28;
          reasons.push(t.matchmaker.reasons.highRefresh);
        }
        if (gpu.includes("rtx")) {
          score += 14;
          reasons.push(t.matchmaker.reasons.rtxGpu);
        } else {
          score -= 16;
        }
      } else if (goal === "creative") {
        if (cat === "gaming-laptops" || cat === "monitors" || proc.includes("m3") || proc.includes("ultra 9")) {
          score += 24;
          reasons.push(t.matchmaker.reasons.colorCapable);
        }
        if (ram.includes("32gb") || ram.includes("18gb")) {
          score += 12;
          reasons.push(t.matchmaker.reasons.highRam);
        } else if (ram.includes("16gb")) {
          score += 6;
        }
        if (cat === "printers" || cat === "chargers-accessories") {
          score -= 22;
        }
      } else if (goal === "office") {
        if (["monitors", "printers", "desktop-computers", "chargers-accessories", "storage-devices", "computer-components"].includes(cat)) {
          score += 28;
          reasons.push(t.matchmaker.reasons.deskEssential);
        } else {
          score -= 18;
        }
      }

      // Budget fit
      const price = p.price_etb;
      if (budget === "under70") {
        if (price <= 70000) {
          score += 14;
          reasons.push(t.matchmaker.reasons.under70Fit);
        } else {
          score -= 35;
        }
      } else if (budget === "mid") {
        if (price >= 65000 && price <= 155000) {
          score += 14;
          reasons.push(t.matchmaker.reasons.midFit);
        } else if (price < 65000) {
          score += 4;
        } else {
          score -= 30;
        }
      } else if (budget === "pro") {
        if (price >= 140000) {
          score += 14;
          reasons.push(t.matchmaker.reasons.proTier);
        } else {
          score -= 12;
        }
      }

      // Condition preference
      if (condPref === "brand_new") {
        if (p.condition === "brand_new") {
          score += 12;
          reasons.push(t.matchmaker.reasons.brandNew);
        } else {
          score -= 40;
        }
      } else if (condPref === "dubai_used") {
        if (p.condition === "dubai_used") {
          score += 12;
          reasons.push(t.matchmaker.reasons.dubaiValue);
        } else {
          score -= 40;
        }
      }

      if (reasons.length === 0 && p.specs?.ram) {
        reasons.push(p.specs.ram);
      }

      return {
        product: p,
        score: Math.max(40, Math.min(99, score)),
        reasons: reasons.slice(0, 2),
      };
    });

    return scored
      .filter((r) => r.score >= 58)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [products, goal, budget, condPref, t]);

  const activeGoalLabel = goalOptions.find((g) => g.id === goal)?.label || goal;
  const activeBudgetLabel = budgetOptions.find((b) => b.id === budget)?.label || budget;
  const activeCondLabel = conditionOptions.find((c) => c.id === condPref)?.label || condPref;

  const consultNote = `I used the Qubee Hardware Finder. Looking for: ${activeGoalLabel}, Budget: ${activeBudgetLabel}, Condition: ${activeCondLabel}. Please recommend your best available option.`;

  return (
    <section
      id="finder"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#06080E] py-20 text-white lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10%] top-1/2 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-[#2563EB]/18 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-12 h-[360px] w-[360px] rounded-full bg-[#0EA5E9]/14 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300">
              <Sparkles className="h-3 w-3" /> {t.matchmaker.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t.matchmaker.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300/90 sm:text-[15.5px]">
              {t.matchmaker.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setGoal("business");
              setBudget("any");
              setCondPref("any");
            }}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.matchmaker.reset}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Controls */}
          <div className="space-y-6 rounded-3xl border border-white/10 bg-[#0B0F19]/90 p-5 backdrop-blur-xl sm:p-7 lg:col-span-5">
            {/* Step 1 */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                {t.matchmaker.step1}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {goalOptions.map((opt) => {
                  const active = goal === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGoal(opt.id)}
                      className={cn(
                        "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all cursor-pointer",
                        active
                          ? "border-sky-400/60 bg-sky-400/15 text-white shadow-[0_0_24px_-10px_rgba(56,189,248,0.5)]"
                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className={cn("h-4 w-4", active ? "text-sky-300" : "text-slate-400")} />
                        {opt.label}
                      </span>
                      {active && <Check className="h-4 w-4 text-sky-300" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 */}
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                {t.matchmaker.step2}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {budgetOptions.map((opt) => {
                  const active = budget === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBudget(opt.id)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "border-white bg-white text-[#06080E]"
                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3 */}
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                {t.matchmaker.step3}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {conditionOptions.map((opt) => {
                  const active = condPref === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCondPref(opt.id)}
                      className={cn(
                        "rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-200"
                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <WhatsAppButton
                inquiryType="general"
                customNote={consultNote}
                variant="dark"
                fullWidth
                size="md"
                label={t.matchmaker.consultAll}
              />
            </div>
          </div>

          {/* Live Matched Cards */}
          <div className="flex flex-col lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">
                {t.matchmaker.matchesTitle}
              </h3>
              <span className="font-mono-num text-xs text-slate-400">
                {matches.length} {matches.length === 1 ? t.common.item : t.common.items}
              </span>
            </div>

            <AnimatePresence mode="wait">
              {matches.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-16 text-center"
                >
                  <Sparkles className="h-7 w-7 text-sky-400/70" />
                  <p className="mt-3 max-w-sm text-sm text-slate-300">
                    {t.matchmaker.noMatches}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={`${goal}-${budget}-${condPref}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="grid flex-1 gap-4"
                >
                  {matches.map(({ product, score, reasons }, idx) => {
                    const img = getPrimaryImage(product);
                    const cond = getConditionMeta(product.condition);
                    const compared = isCompared(product.id);
                    return (
                      <div
                        key={product.id}
                        className={cn(
                          "group relative flex flex-col gap-4 overflow-hidden rounded-2xl border p-4 transition-all sm:flex-row sm:items-center sm:p-5",
                          idx === 0
                            ? "border-sky-400/40 bg-gradient-to-r from-[#0F1B30] to-[#0B1220] shadow-[0_12px_40px_-20px_rgba(56,189,248,0.4)]"
                            : "border-white/10 bg-[#0B0F19]/80 hover:border-white/20"
                        )}
                      >
                        <Link
                          href={`/products/${product.slug}`}
                          className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[#F1F4F8] sm:w-40"
                        >
                          <img
                            src={img.url}
                            alt={img.alt}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-2 top-2 rounded-full bg-[#06080E]/85 px-2 py-0.5 font-mono-num text-[10.5px] font-semibold text-sky-300 backdrop-blur-md">
                            {score}% {t.matchmaker.matchScore}
                          </span>
                        </Link>

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-400">
                              {product.brand_name}
                            </span>
                            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", cond.darkClassName)}>
                              {getTranslatedCondition(t, product.condition)}
                            </span>
                            {idx === 0 && (
                              <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                                {t.matchmaker.bestFit}
                              </span>
                            )}
                          </div>

                          <Link href={`/products/${product.slug}`}>
                            <h4 className="font-display text-lg font-semibold text-white group-hover:text-sky-300 transition-colors">
                              {product.name}
                            </h4>
                          </Link>

                          <div className="flex flex-wrap gap-1.5">
                            {reasons.map((r) => (
                              <span
                                key={r}
                                className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[11px] text-slate-200"
                              >
                                {r}
                              </span>
                            ))}
                            {product.specs?.processor && (
                              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-400">
                                {product.specs.processor}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <p className="font-mono-num text-lg font-semibold text-white">
                              {formatETB(product.price_etb)}
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleCompare(product.id)}
                                aria-label="Compare"
                                className={cn(
                                  "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer",
                                  compared
                                    ? "border-sky-400 bg-sky-400 text-[#06080E]"
                                    : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                                )}
                              >
                                <Scale className="h-3.5 w-3.5" />
                              </button>
                              <Link
                                href={`/products/${product.slug}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                              >
                                {t.matchmaker.viewDetails}
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                              <WhatsAppButton
                                product={product}
                                inquiryType="product"
                                customNote={`Matched via Hardware Finder (${activeGoalLabel}, ${activeBudgetLabel}).`}
                                size="sm"
                                variant="dark"
                                label={t.matchmaker.inquireMatch}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
