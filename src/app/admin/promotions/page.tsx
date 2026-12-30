"use client";

import { useState } from "react";
import { Plus, Trash2, Megaphone } from "lucide-react";
import type { Promotion, PromotionPlacement } from "@/types/database";
import { AdminShell } from "@/components/admin/AdminShell";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/cn";

export default function AdminPromotionsPage() {
  const { promotions, upsertPromotion, deletePromotion } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Explore Catalog");
  const [ctaHref, setCtaHref] = useState("/products");
  const [placement, setPlacement] = useState<PromotionPlacement>("mid_page_spotlight");
  const [isActive, setIsActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSubtitle("");
    setBadgeText("");
    setCtaLabel("Explore Catalog");
    setCtaHref("/products");
    setPlacement("mid_page_spotlight");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (p: Promotion) => {
    setEditing(p);
    setTitle(p.title);
    setSubtitle(p.subtitle);
    setBadgeText(p.badge_text || "");
    setCtaLabel(p.cta_label);
    setCtaHref(p.cta_href);
    setPlacement(p.placement);
    setIsActive(p.is_active);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertPromotion({
        id: editing?.id,
        title,
        subtitle,
        badge_text: badgeText.trim() || null,
        cta_label: ctaLabel,
        cta_href: ctaHref,
        placement,
        discount_note: null,
        is_active: isActive,
        is_demo: false,
        starts_at: null,
        ends_at: null,
        sort_order: editing?.sort_order ?? promotions.length + 1,
      });
      setModalOpen(false);
    } catch {
      // Error toast is surfaced by the store provider.
    }
  };

  return (
    <AdminShell
      title="Promotions & Banners"
      subtitle="Control homepage banners and promotional announcements."
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0F19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Plus className="h-4 w-4" /> New Banner
        </button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {promotions.map((promo) => (
          <div
            key={promo.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-600">
                  <Megaphone className="h-3 w-3" />
                  {promo.placement.replace(/_/g, " ")}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold",
                    promo.is_active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  )}
                >
                  {promo.is_active ? "Active" : "Paused"}
                </span>
              </div>
              <h2 className="mt-3 font-display text-lg font-semibold text-[#0B0F19]">
                {promo.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                {promo.subtitle}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
              <span className="font-mono text-slate-400">{promo.cta_href}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(promo)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await deletePromotion(promo.id);
                    } catch {
                      // Error toast is surfaced by the store provider.
                    }
                  }}
                  aria-label="Delete promotion"
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Promotion" : "Create Promotion"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle *</label>
            <textarea
              rows={3}
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Placement</label>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value as PromotionPlacement)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#2563EB]"
              >
                <option value="announcement_bar">Top Announcement Bar</option>
                <option value="mid_page_spotlight">Gaming Spotlight Banner</option>
                <option value="hero_banner">Hero Banner</option>
                <option value="collection_banner">Collection Banner</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Badge Text</label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Button label"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#2563EB]"
            />
            <input
              type="text"
              value={ctaHref}
              onChange={(e) => setCtaHref(e.target.value)}
              placeholder="/products"
              className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Banner is active on storefront
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0B0F19] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2563EB]"
            >
              Save Promotion
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
