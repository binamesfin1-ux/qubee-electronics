"use client";

import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Package,
  CheckCircle2,
  XCircle,
  Tag,
  MessageSquareText,
  ArrowRight,
  Clock,
  Sparkles,
  BadgeCheck,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/components/providers/StoreProvider";
import { formatETB, getStockMeta } from "@/lib/format";
import { cn } from "@/lib/cn";

const CONDITION_COLORS = ["#10B981", "#F59E0B", "#0EA5E9"];

export default function AdminOverviewPage() {
  const { products, categories, inventoryEvents, inquiries } = useStore();

  const totalProducts = products.length;
  const availableCount = products.filter((p) => p.stock_status === "available").length;
  const soldCount = products.filter((p) => p.stock_status === "sold").length;
  const outOfStockCount = products.filter((p) => p.stock_status === "out_of_stock").length;
  const reservedCount = products.filter((p) => p.stock_status === "reserved").length;
  const brandNewCount = products.filter((p) => p.condition === "brand_new").length;
  const dubaiUsedCount = products.filter((p) => p.condition === "dubai_used").length;
  const refurbishedCount = products.filter((p) => p.condition === "refurbished").length;

  const categoryChartData = categories
    .map((c) => ({
      name: c.short_name,
      count: products.filter((p) => p.category_slug === c.slug).length,
    }))
    .filter((d) => d.count > 0);

  const conditionChartData = [
    { name: "Brand New", value: brandNewCount },
    { name: "Dubai Used", value: dubaiUsedCount },
    { name: "Refurbished", value: refurbishedCount },
  ].filter((d) => d.value > 0);

  const kpis = [
    {
      label: "Total Products",
      value: totalProducts,
      sub: `${reservedCount} reserved`,
      icon: Package,
      accent: "bg-[#0B0F19] text-sky-400",
    },
    {
      label: "Available",
      value: availableCount,
      sub: "Active in catalog",
      icon: CheckCircle2,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Sold",
      value: soldCount,
      sub: "Archived sales",
      icon: Tag,
      accent: "bg-slate-100 text-slate-600",
    },
    {
      label: "Out of Stock",
      value: outOfStockCount,
      sub: "Needs restock",
      icon: XCircle,
      accent: "bg-rose-50 text-rose-600",
    },
    {
      label: "Brand-New Inventory",
      value: brandNewCount,
      sub: "Factory-sealed",
      icon: Sparkles,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Dubai-Used Inventory",
      value: dubaiUsedCount,
      sub: "Pre-owned tier",
      icon: BadgeCheck,
      accent: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <AdminShell
      title="Executive Overview"
      subtitle="Live metrics computed directly from your catalog records."
      actions={
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B0F19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          Manage Products
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", kpi.accent)}>
                <kpi.icon className="h-4 w-4" />
              </div>
              <p className="mt-4 font-mono-num text-2xl font-semibold text-[#0B0F19]">
                {kpi.value}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-700">
                {kpi.label}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                  Inventory by Category
                </h2>
                <p className="text-xs text-slate-500">
                  Actual catalog distribution across active hardware categories
                </p>
              </div>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "#F1F5F9" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2E8F0",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="#0B0F19" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-4">
            <h2 className="font-display text-base font-semibold text-[#0B0F19]">
              Condition Mix
            </h2>
            <p className="text-xs text-slate-500">
              Brand New vs. Dubai Used vs. Refurbished
            </p>
            <div className="mt-2 h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conditionChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {conditionChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CONDITION_COLORS[idx % CONDITION_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              {conditionChartData.map((d, idx) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CONDITION_COLORS[idx % CONDITION_COLORS.length] }}
                    />
                    {d.name}
                  </span>
                  <span className="font-mono-num font-semibold text-[#0B0F19]">
                    {d.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Updates & Recent Inquiries */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                Recent Inventory Events
              </h2>
              <Link href="/admin/inventory" className="text-xs font-semibold text-[#2563EB] hover:underline">
                View log
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {inventoryEvents.slice(0, 5).map((evt) => {
                const st = getStockMeta(evt.new_status);
                return (
                  <div key={evt.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0B0F19]">
                        {evt.product_name}
                      </p>
                      <p className="mt-0.5 text-slate-500">{evt.note}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {new Date(evt.created_at).toLocaleDateString()} · {evt.actor_name}
                      </p>
                    </div>
                    <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold", st.badgeClass)}>
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                Recent Inquiries
              </h2>
              <Link href="/admin/inquiries" className="text-xs font-semibold text-[#2563EB] hover:underline">
                Open queue
              </Link>
            </div>
            {inquiries.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                <MessageSquareText className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                No customer inquiries recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {inquiries.slice(0, 5).map((inq) => (
                  <div key={inq.id} className="py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B0F19]">
                        {inq.product_name || "General Inquiry"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                          inq.status === "new" && "bg-sky-100 text-sky-700",
                          inq.status === "contacted" && "bg-amber-100 text-amber-800",
                          inq.status === "closed" && "bg-slate-100 text-slate-600"
                        )}
                      >
                        {inq.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-slate-500">{inq.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {inq.customer_name || "Visitor"}
                      {inq.product_price_etb ? ` · ${formatETB(inq.product_price_etb)}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
