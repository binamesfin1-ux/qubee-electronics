"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { adminPasswordSchema } from "@/lib/validation";

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-slate-300">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 pr-11 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

const INVALID_LINK_MESSAGE =
  "This reset link is invalid, expired, or was opened in a different browser than the one used to request it. Please request a new reset link.";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const isLive = isSupabaseConfigured();

  const [status, setStatus] = useState<"checking" | "ready" | "invalid" | "done">(
    isLive ? "checking" : "invalid"
  );
  const [linkError, setLinkError] = useState<string | null>(
    isLive ? null : "Password recovery is only available when Supabase Auth is connected."
  );

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLive) return;
    let active = true;
    let unsubscribe: (() => void) | null = null;

    const markReady = () => {
      if (!active) return;
      setStatus("ready");
      setLinkError(null);
    };

    async function setup() {
      const supabase = createClient();
      if (!supabase) {
        if (active) {
          setStatus("invalid");
          setLinkError("Supabase client unavailable.");
        }
        return;
      }

      const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY" && session) {
          markReady();
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();

      const initialUrl = new URL(window.location.href);
      const hashParams = new URLSearchParams(initialUrl.hash.replace(/^#/, ""));
      const errorDescription =
        initialUrl.searchParams.get("error_description") ||
        hashParams.get("error_description");
      if (errorDescription) {
        if (active) {
          setStatus("invalid");
          setLinkError(errorDescription);
        }
        return;
      }

      const code = initialUrl.searchParams.get("code");
      const tokenHash = initialUrl.searchParams.get("token_hash");
      const recoveryType =
        initialUrl.searchParams.get("type") === "recovery" ||
        hashParams.get("type") === "recovery";
      const hadRecoveryFlow = Boolean(code || tokenHash || recoveryType);

      if (!hadRecoveryFlow) {
        if (active) {
          setStatus("invalid");
          setLinkError(
            "Open the password reset link sent to your email to set a new password."
          );
        }
        return;
      }

      // Some projects use token_hash recovery links instead of code/hash links.
      if (tokenHash && recoveryType && !code) {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "recovery",
        });
        if (!active) return;
        if (error || !data.session) {
          setStatus("invalid");
          setLinkError(INVALID_LINK_MESSAGE);
          return;
        }
        window.history.replaceState(null, "", window.location.pathname);
        markReady();
        return;
      }

      // PKCE `code` and implicit `#access_token` links are exchanged
      // automatically by the Supabase browser client during initialization.
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error || !data.session) {
        setStatus("invalid");
        setLinkError(INVALID_LINK_MESSAGE);
        return;
      }
      markReady();
    }

    void setup().catch(() => {
      if (active) {
        setStatus("invalid");
        setLinkError(INVALID_LINK_MESSAGE);
      }
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [isLive]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = adminPasswordSchema.safeParse(newPassword);
    if (!parsed.success) {
      setSubmitError(parsed.error.issues[0]?.message || "Enter a valid new password.");
      return;
    }
    if (parsed.data !== confirmPassword) {
      setSubmitError("New password and confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase client unavailable.");
      const { error } = await supabase.auth.updateUser({ password: parsed.data });
      if (error) throw error;

      // Clear the recovery session and revoke other sessions for safety.
      const { error: globalSignOutError } = await supabase.auth.signOut({ scope: "global" });
      if (globalSignOutError) {
        await supabase.auth.signOut({ scope: "local" });
      }

      setStatus("done");
      router.replace("/admin/login?reset=success");
      router.refresh();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not update your password.");
    } finally {
      setBusy(false);
    }
  };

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
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#0B0F19]/90 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="/" className="mb-5">
            <BrandMark variant="dark" />
          </Link>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
            Set New Admin Password
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Choose a new password for your Qubee Electronics admin account.
          </p>
        </div>

        {status === "checking" && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verifying reset link...</span>
          </div>
        )}

        {status === "invalid" && (
          <div className="space-y-5">
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{linkError || INVALID_LINK_MESSAGE}</span>
            </div>
            {isLive && (
              <Link
                href="/admin/login?mode=forgot"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50"
              >
                <KeyRound className="h-4 w-4" />
                <span>Request a New Reset Link</span>
              </Link>
            )}
            <Link
              href="/admin/login"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        )}

        {status === "ready" && (
          <>
            {submitError && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <PasswordField
                id="reset-new-password"
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                disabled={busy}
              />
              <PasswordField
                id="reset-confirm-password"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                placeholder="Repeat the new password"
                disabled={busy}
              />
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50 disabled:opacity-60 cursor-pointer"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                <span>{busy ? "Updating..." : "Update Password"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </>
        )}

        {status === "done" && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Password updated. Redirecting to sign in...</span>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-slate-400 hover:text-white">
            ← Return to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
