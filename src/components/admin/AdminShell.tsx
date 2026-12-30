"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Boxes,
  Megaphone,
  MessageSquareText,
  Settings,
  KeyRound,
  Menu,
  X,
  ArrowUpRight,
  LogOut,
  Database,
  AlertTriangle,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { useStore } from "@/components/providers/StoreProvider";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/promotions", label: "Promotions", icon: Megaphone },
  { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquareText },
  { href: "/admin/settings", label: "Business Settings", icon: Settings },
  { href: "/admin/account", label: "Login & Security", icon: KeyRound },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLiveBackend, inquiries, notify, refreshAdminData } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    void refreshAdminData();
  }, [refreshAdminData]);

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  const handleLogout = async () => {
    if (isLiveBackend) {
      const supabase = createClient();
      if (supabase) await supabase.auth.signOut();
      await refreshAdminData();
    } else {
      await fetch("/api/admin/logout", { method: "POST" });
    }
    notify("Signed out securely", "info");
    router.push("/admin/login");
    router.refresh();
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0B0F19] text-slate-300">
      <div className="flex h-[68px] items-center justify-between border-b border-white/[0.08] px-5">
        <Link href="/admin" className="inline-flex">
          <BrandMark variant="dark" />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Management
        </p>
        {NAV_ITEMS.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <item.icon className={cn("h-4 w-4", active ? "text-sky-400" : "text-slate-500")} />
                {item.label}
              </span>
              {item.href === "/admin/inquiries" && newInquiriesCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-sky-500/20 px-1.5 text-[10px] font-semibold text-sky-300">
                  {newInquiriesCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/[0.08] p-3">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
        >
          <span>View Live Storefront</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F6FA] text-[#0B0F19]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[85] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-[#06080E]/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-64 shadow-2xl"
            >
              {SidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="flex min-h-[68px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-semibold tracking-tight text-[#0B0F19] sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-slate-500 sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex",
                  isLiveBackend
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                )}
              >
                <Database className="h-3 w-3" />
                {isLiveBackend ? "Supabase Connected" : "Local Demo Preview"}
              </span>
              {actions}
            </div>
          </div>
        </header>

        {!isLiveBackend && (
          <div className="border-b border-amber-200/80 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 sm:px-6 lg:px-8">
            <div className="flex items-start gap-2 sm:items-center">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700 sm:mt-0" />
              <p>
                <strong>Demo Preview Mode:</strong> Changes persist locally in this browser. Connect{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{" "}
                for live multi-user authentication, PostgreSQL, and Storage security.
              </p>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
