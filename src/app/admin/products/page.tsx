"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  ExternalLink,
} from "lucide-react";
import type { Product } from "@/types/database";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductFormModal } from "@/components/admin/ProductFormModal";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatETB,
  getConditionMeta,
  getPrimaryImage,
  getStockMeta,
} from "@/lib/format";
import { cn } from "@/lib/cn";

export default function AdminProductsPage() {
  const { products, categories, deleteProduct, upsertProduct } = useStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category_slug !== categoryFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.reference_id} ${p.brand_name} ${p.model}`.toLowerCase().includes(q);
    });
  }, [products, search, categoryFilter]);

  const toggleFeatured = async (p: Product) => {
    try {
      await upsertProduct({ ...p, is_featured: !p.is_featured });
    } catch {
      // Error toast is surfaced by the store provider.
    }
  };

  return (
    <AdminShell
      title="Product Management"
      subtitle={`${products.length} total catalog entries`}
      actions={
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0F19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      }
    >
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ref ID, brand..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Condition</th>
                <th className="px-4 py-3.5">Price (ETB)</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5 text-center">Featured</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const img = getPrimaryImage(p);
                const cond = getConditionMeta(p.condition);
                const stock = getStockMeta(p.stock_status);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={img.url}
                          alt={img.alt}
                          loading="lazy"
                          decoding="async"
                          className="h-11 w-14 shrink-0 rounded-lg bg-slate-100 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0B0F19]">{p.name}</p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {p.reference_id} · {p.category_name}
                            {p.is_demo ? " · Demo" : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", cond.className)}>
                        {cond.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono-num font-semibold text-[#0B0F19]">
                      {formatETB(p.price_etb)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", stock.badgeClass)}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", stock.dotColor)} />
                        {stock.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        aria-label="Toggle featured"
                        className={cn(
                          "inline-flex rounded-lg p-1.5 transition-colors",
                          p.is_featured ? "text-amber-500 bg-amber-50" : "text-slate-300 hover:bg-slate-100"
                        )}
                      >
                        <Star className={cn("h-4 w-4", p.is_featured && "fill-current")} />
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          aria-label="View on storefront"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B0F19]"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(p);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${p.name}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#2563EB]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(p)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Stack */}
        <div className="grid gap-3 md:hidden">
          {filtered.map((p) => {
            const img = getPrimaryImage(p);
            const cond = getConditionMeta(p.condition);
            const stock = getStockMeta(p.stock_status);
            return (
              <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <img src={img.url} alt={img.alt} loading="lazy" decoding="async" className="h-16 w-20 shrink-0 rounded-xl bg-slate-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-semibold text-[#0B0F19]">{p.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">{p.reference_id}</p>
                    <p className="mt-1 font-mono-num text-sm font-semibold text-[#0B0F19]">
                      {formatETB(p.price_etb)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex gap-1.5">
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", cond.className)}>{cond.label}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", stock.badgeClass)}>{stock.label}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(p);
                        setFormOpen(true);
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(p)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingProduct={editing}
      />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Confirm Deletion"
        subtitle="This action removes the product from the active catalog."
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete{" "}
          <strong className="text-[#0B0F19]">{deleting?.name}</strong> (
          <span className="font-mono text-xs">{deleting?.reference_id}</span>)?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              if (deleting) {
                try {
                  await deleteProduct(deleting.id);
                } catch {
                  return;
                }
              }
              setDeleting(null);
            }}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Delete Product
          </button>
        </div>
      </Modal>
    </AdminShell>
  );
}
