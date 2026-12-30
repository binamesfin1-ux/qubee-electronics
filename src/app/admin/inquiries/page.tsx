"use client";

import { MessageSquareText, Trash2 } from "lucide-react";
import type { InquiryStatus } from "@/types/database";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/components/providers/StoreProvider";
import { formatETB } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function AdminInquiriesPage() {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useStore();

  return (
    <AdminShell
      title="Customer Inquiries"
      subtitle="Track WhatsApp-initiated leads and follow-up status."
    >
      {inquiries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-24 text-center">
          <MessageSquareText className="h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-[#0B0F19]">No inquiries yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Inquiries initiated from product pages appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                      {inq.product_name || "General Inquiry"}
                    </h2>
                    {inq.product_reference && (
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10.5px] text-slate-500">
                        {inq.product_reference}
                      </span>
                    )}
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-sky-700">
                      {inq.inquiry_type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {inq.customer_name || "Storefront Visitor"}
                    {inq.customer_phone ? ` · ${inq.customer_phone}` : ""}
                    {inq.product_price_etb ? ` · ${formatETB(inq.product_price_etb)}` : ""}
                    {" · "}
                    {new Date(inq.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Inquiry status"
                    value={inq.status}
                    onChange={async (e) => {
                      try {
                        await updateInquiryStatus(inq.id, e.target.value as InquiryStatus);
                      } catch {
                        // Error toast is surfaced by the store provider.
                      }
                    }}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-semibold outline-none",
                      inq.status === "new" && "border-sky-200 bg-sky-50 text-sky-700",
                      inq.status === "contacted" && "border-amber-200 bg-amber-50 text-amber-800",
                      inq.status === "closed" && "border-slate-200 bg-slate-50 text-slate-600"
                    )}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteInquiry(inq.id);
                      } catch {
                        // Error toast is surfaced by the store provider.
                      }
                    }}
                    aria-label="Delete inquiry"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700">
                {inq.message}
              </pre>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
