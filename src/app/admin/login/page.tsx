"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  Mail,
  Loader2,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { adminEmailSchema } from "@/lib/validation";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLive = isSupabaseConfigured();

  const [mode, setMode] = useState<"login" | "forgot">(
    searchParams.get("mode") === "forgot" ? "forgot" : "login"
  );
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [resetEmail, setResetEmail] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const justReset = searchParams.get("reset") === "success";

  const nextPath = searchParams.get("next");
  const safeNext =
    nextPath && nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
      ? nextPath
      : "/admin";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLive) {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase client unavailable.");
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email: identifier.trim(),
          password,
        });
        if (authErr) throw authErr;
      } else {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: identifier.trim(),
            password,
          }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Invalid username or password.");
        }
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    const parsed = adminEmailSchema.safeParse(resetEmail);
    if (!parsed.success) {
      setResetError(parsed.error.issues[0]?.message || "Enter a valid email address.");
      return;
    }

    setResetBusy(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase client unavailable.");
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (resetErr) throw resetErr;
      setResetSent(true);
    } catch (err) {
      setResetError(err instanceof Error ? err.message : "Could not send the reset email.");
    } finally {
      setResetBusy(false);
    }
  };

  const switchMode = (next: "login" | "forgot") => {
    setMode(next);
    setError(null);
    setResetError(null);
    setResetSent(false);
  };

  return (
    <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#0B0F19]/90 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <Link href="/" className="mb-5">
          <BrandMark variant="dark" />
        </Link>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
          {mode === "forgot" ? "Reset Admin Password" : "Administration Sign In"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {mode === "forgot"
            ? "Enter your admin email to receive a secure reset link."
            : "Protected access for Qubee Electronics owners and staff."}
        </p>
      </div>

      {!isLive && mode === "login" && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-sky-400/25 bg-sky-400/10 p-4 text-xs leading-relaxed text-sky-100">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <div>
            <p className="font-semibold">Protected Demo Access</p>
            <p className="mt-1 text-sky-100/80">
              Verified server-side with an HttpOnly signed session cookie.
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-sky-200">
              Demo credentials: <strong>admin</strong> / <strong>admin123</strong>
            </p>
            <p className="mt-1 text-[10.5px] text-amber-200/80">
              Set custom env credentials or connect Supabase Auth before live launch.
            </p>
          </div>
        </div>
      )}

      {justReset && mode === "login" && !error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Your password was updated successfully. Sign in with your new password.</span>
        </div>
      )}

      {mode === "login" ? (
        <>
          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-identifier"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                {isLive ? "Email Address" : "Username"}
              </label>
              <input
                id="admin-identifier"
                type={isLive ? "email" : "text"}
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={isLive ? "owner@company.com" : "Enter username"}
                className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                {isLive && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-xs font-medium text-sky-300 hover:text-sky-200"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 pr-11 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50 disabled:opacity-60 cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>{loading ? "Verifying..." : "Sign In"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </>
      ) : (
        <>
          {resetError && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{resetError}</span>
            </div>
          )}

          {resetSent ? (
            <div className="space-y-5">
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  If an admin account exists for <strong>{resetEmail.trim()}</strong>, a password
                  reset link has been sent. Check your inbox and spam folder, then open the link on
                  this device to set a new password.
                </span>
              </div>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Sign In</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Admin Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="owner@company.com"
                  className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <button
                type="submit"
                disabled={resetBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50 disabled:opacity-60 cursor-pointer"
              >
                {resetBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                <span>{resetBusy ? "Sending..." : "Send Reset Link"}</span>
              </button>

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </button>
            </form>
          )}
        </>
      )}

      <div className="mt-6 text-center">
        <Link href="/" className="text-xs text-slate-400 hover:text-white">
          ← Return to storefront
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#06080E] px-4 py-12 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-architectural-grid opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2563EB]/20 blur-[140px]"
      />
      <Suspense fallback={<div className="text-sm text-slate-400">Loading sign in...</div>}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}
