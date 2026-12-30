"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const INVALID_LINK_MESSAGE =
  "This confirmation link is invalid, expired, already used, or was opened in a different browser than the one used to request the email change.";

export default function AdminEmailConfirmedPage() {
  const isLive = isSupabaseConfigured();

  const [status, setStatus] = useState<"checking" | "confirmed" | "pending" | "invalid">(
    isLive ? "checking" : "invalid"
  );
  const [hasSession, setHasSession] = useState(false);
  const [currentEmail, setCurrentEmail] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(
    isLive ? null : "Email confirmation is only available when Supabase Auth is connected."
  );

  useEffect(() => {
    if (!isLive) return;
    let active = true;

    async function verify() {
      const supabase = createClient();
      if (!supabase) {
        if (active) {
          setStatus("invalid");
          setMessage("Supabase client unavailable.");
        }
        return;
      }

      const initialUrl = new URL(window.location.href);
      const hashParams = new URLSearchParams(initialUrl.hash.replace(/^#/, ""));
      const errorDescription =
        initialUrl.searchParams.get("error_description") ||
        hashParams.get("error_description");
      if (errorDescription) {
        if (active) {
          setStatus("invalid");
          setMessage(errorDescription);
        }
        return;
      }

      const code = initialUrl.searchParams.get("code");
      const tokenHash = initialUrl.searchParams.get("token_hash");
      const type = initialUrl.searchParams.get("type") || hashParams.get("type");
      const hadConfirmationFlow = Boolean(
        code || tokenHash || type === "email_change" || hashParams.has("access_token")
      );

      if (!hadConfirmationFlow) {
        if (active) {
          setStatus("invalid");
          setMessage(
            "Open the confirmation link sent to your email to complete the email change."
          );
        }
        return;
      }

      // Support projects whose email template sends token_hash links directly.
      if (tokenHash && type === "email_change" && !code) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "email_change",
        });
        if (!active) return;
        if (error) {
          setStatus("invalid");
          setMessage(INVALID_LINK_MESSAGE);
          return;
        }
        window.history.replaceState(null, "", window.location.pathname);
      } else {
        // PKCE `code` and implicit `#access_token` callbacks are exchanged
        // automatically by the Supabase browser client during initialization.
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error || !data.session) {
          setStatus("invalid");
          setMessage(INVALID_LINK_MESSAGE);
          return;
        }
      }

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !userData.user) {
        setStatus("invalid");
        setMessage(INVALID_LINK_MESSAGE);
        return;
      }

      const user = userData.user;
      setHasSession(true);
      setCurrentEmail(user.email ?? null);

      if (user.new_email && user.email !== user.new_email) {
        setPendingEmail(user.new_email);
        setStatus("pending");
        return;
      }

      setStatus("confirmed");
    }

    void verify().catch(() => {
      if (active) {
        setStatus("invalid");
        setMessage(INVALID_LINK_MESSAGE);
      }
    });

    return () => {
      active = false;
    };
  }, [isLive]);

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
            Email Confirmation
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Confirming the new login email for your admin account.
          </p>
        </div>

        {status === "checking" && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verifying confirmation link...</span>
          </div>
        )}

        {status === "confirmed" && (
          <div className="space-y-5">
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Email confirmed successfully</p>
                <p className="mt-1">
                  {currentEmail ? (
                    <>
                      Your login email is now{" "}
                      <strong className="break-all">{currentEmail}</strong>. Use it the next time
                      you sign in.
                    </>
                  ) : (
                    "Your login email has been updated. Use the new email the next time you sign in."
                  )}
                </p>
              </div>
            </div>
            {hasSession ? (
              <Link
                href="/admin/account"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50"
              >
                <Mail className="h-4 w-4" />
                <span>View Login & Security</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/admin/login"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50"
              >
                <span>Continue to Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        {status === "pending" && (
          <div className="space-y-5">
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">One more confirmation is needed</p>
                <p className="mt-1">
                  Secure email change is enabled, so Supabase requires confirmation from both your
                  current and new email addresses.
                  {pendingEmail && (
                    <>
                      {" "}
                      Please also open the confirmation link sent to{" "}
                      <strong className="break-all">{pendingEmail}</strong> (or your current
                      address) in this browser to finish the change.
                    </>
                  )}
                </p>
              </div>
            </div>
            {hasSession && (
              <Link
                href="/admin"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50"
              >
                <span>Go to Admin Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        {status === "invalid" && (
          <div className="space-y-5">
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message || INVALID_LINK_MESSAGE}</span>
            </div>
            {isLive && (
              <Link
                href="/admin/account"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06080E] transition-colors hover:bg-sky-50"
              >
                <Mail className="h-4 w-4" />
                <span>Check Login & Security</span>
              </Link>
            )}
            <Link
              href="/admin/login"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
            >
              <span>Back to Sign In</span>
            </Link>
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
