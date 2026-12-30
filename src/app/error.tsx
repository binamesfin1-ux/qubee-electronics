"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-rose-600">
        Something went wrong
      </p>
      <h1 className="mt-3 font-display text-2xl font-semibold text-[#0B0F19]">
        Unexpected storefront error
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Please retry loading this page. If the issue persists, check browser console details or return home.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
      >
        <RotateCcw className="h-4 w-4" /> Try Again
      </button>
    </div>
  );
}
