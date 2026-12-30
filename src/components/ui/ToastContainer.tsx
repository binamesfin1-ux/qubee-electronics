"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/cn";

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-sm:bottom-20 max-sm:right-3 max-sm:left-3"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className={cn(
              "pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-xl",
              toast.tone === "success" && "border-emerald-500/20 bg-[#0B0F19]/95 text-white",
              toast.tone === "warning" && "border-amber-400/30 bg-[#0B0F19]/95 text-amber-100",
              toast.tone === "error" && "border-rose-500/30 bg-[#0B0F19]/95 text-rose-100",
              toast.tone === "info" && "border-white/10 bg-[#0B0F19]/95 text-slate-100"
            )}
          >
            {toast.tone === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
            {toast.tone === "warning" && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />}
            {toast.tone === "error" && <XCircle className="h-4 w-4 shrink-0 text-rose-400" />}
            {toast.tone === "info" && <Info className="h-4 w-4 shrink-0 text-sky-400" />}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-0.5 text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
