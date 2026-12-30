"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import type { StockStatus } from "@/types/database";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/components/providers/StoreProvider";
import { getStockMeta } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function AdminInventoryPage() {
  const { products, inventoryEvents, updateStockStatus } = useStore();
  const [note, setNote] = useState("");

  return (
    <AdminShell
      title="Inventory Management"
      subtitle="Update availability states and keep a clean audit trail."
    >
      <div className="space-y-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-display text-base font-semibold text-[#0B0F19]">
              Stock Status Control
            </h2>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional audit note for next update..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none focus:border-[#2563EB] sm:w-72"
            />
          </div>

          <div className="divide-y divide-slate-100">
            {products.map((p) => {
              const st = getStockMeta(p.stock_status);
              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0B0F19]">{p.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">
                      {p.reference_id} · Qty: {p.quantity}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", st.badgeClass)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", st.dotColor)} />
                      {st.label}
                    </span>
                    <select
                      aria-label={`Change stock status for ${p.name}`}
                      value={p.stock_status}
                      onChange={async (e) => {
                        try {
                          await updateStockStatus(
                            p.id,
                            e.target.value as StockStatus,
                            note
                          );
                          setNote("");
                        } catch {
                          // Error toast is surfaced by the store provider.
                        }
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#0B0F19] outline-none focus:border-[#2563EB]"
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-display text-base font-semibold text-[#0B0F19]">
            Audit History
          </h2>
          <div className="divide-y divide-slate-100">
            {inventoryEvents.map((evt) => {
              const st = getStockMeta(evt.new_status);
              return (
                <div key={evt.id} className="flex flex-col justify-between gap-2 py-3 text-xs sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold text-[#0B0F19]">
                      {evt.product_name}{" "}
                      <span className="font-mono font-normal text-slate-400">({evt.product_ref})</span>
                    </p>
                    <p className="text-slate-500">{evt.note}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", st.badgeClass)}>
                      {st.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {new Date(evt.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
