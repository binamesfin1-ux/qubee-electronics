"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { adminEmailSchema, adminPasswordSchema } from "@/lib/validation";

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
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-slate-700">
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
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm outline-none focus:border-[#2563EB] disabled:bg-slate-50 disabled:text-slate-400"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export default function AdminAccountPage() {
  const isLive = isSupabaseConfigured();

  const [currentEmail, setCurrentEmail] = useState<string | null>(null);
  const [loadingAccount, setLoadingAccount] = useState(true);

  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const [passwordCurrent, setPasswordCurrent] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isLive) {
        if (active) setLoadingAccount(false);
        return;
      }
      try {
        const supabase = createClient();
        if (!supabase) throw new Error("Supabase client unavailable.");
        const { data, error } = await supabase.auth.getUser();
        if (error) throw error;
        if (active) setCurrentEmail(data.user?.email ?? null);
      } catch (err) {
        if (active) {
          setEmailError(err instanceof Error ? err.message : "Could not load your account.");
        }
      } finally {
        if (active) setLoadingAccount(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [isLive]);

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setEmailSuccess(null);

    const parsed = adminEmailSchema.safeParse(newEmail);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message || "Enter a valid email address.");
      return;
    }
    if (!currentEmail) {
      setEmailError("Could not determine your current login email.");
      return;
    }
    if (parsed.data.toLowerCase() === currentEmail.toLowerCase()) {
      setEmailError("New email must be different from your current email.");
      return;
    }
    if (!emailCurrentPassword) {
      setEmailError("Enter your current password to confirm this change.");
      return;
    }

    setEmailBusy(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase client unavailable.");

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const activeEmail = userData.user?.email || currentEmail;
      if (parsed.data.toLowerCase() === activeEmail.toLowerCase()) {
        throw new Error("New email must be different from your current email.");
      }

      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: activeEmail,
        password: emailCurrentPassword,
      });
      if (verifyError) throw new Error("Current password is incorrect.");

      const { data, error } = await supabase.auth.updateUser(
        { email: parsed.data },
        { emailRedirectTo: `${window.location.origin}/admin/email-confirmed` }
      );
      if (error) throw error;

      const confirmedEmail = data.user?.email;
      if (
        confirmedEmail &&
        confirmedEmail.toLowerCase() === parsed.data.toLowerCase() &&
        !data.user?.new_email
      ) {
        setCurrentEmail(confirmedEmail);
        setEmailSuccess("Your login email has been updated. Use the new email the next time you sign in.");
      } else {
        setEmailSuccess(
          `A confirmation link was sent to ${parsed.data}. Your login email will change after you confirm it. Open the link in this same browser to see the confirmation page. If secure email change is enabled, confirm from both your new and current inbox.`
        );
      }
      setNewEmail("");
      setEmailCurrentPassword("");
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Could not update your email.");
    } finally {
      setEmailBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    const parsed = adminPasswordSchema.safeParse(newPassword);
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message || "Enter a valid new password.");
      return;
    }
    if (parsed.data !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    if (!currentEmail) {
      setPasswordError("Could not determine your current login email.");
      return;
    }
    if (!passwordCurrent) {
      setPasswordError("Enter your current password to confirm this change.");
      return;
    }

    setPasswordBusy(true);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase client unavailable.");

      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const activeEmail = userData.user?.email || currentEmail;

      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: activeEmail,
        password: passwordCurrent,
      });
      if (verifyError) throw new Error("Current password is incorrect.");

      const { error } = await supabase.auth.updateUser({ password: parsed.data });
      if (error) throw error;

      setPasswordSuccess("Your password has been updated. Use the new password the next time you sign in.");
      setPasswordCurrent("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Could not update your password.");
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <AdminShell
      title="Login & Security"
      subtitle="Change the email address and password used to access the admin dashboard."
    >
      <div className="max-w-3xl space-y-6">
        {!isLive ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 shadow-sm">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <h2 className="font-display text-base font-semibold">Supabase Auth Required</h2>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  Credential changes and password recovery require a connected Supabase project. In
                  local demo mode, the login credentials are controlled by the{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                    DEMO_ADMIN_USERNAME
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                    DEMO_ADMIN_PASSWORD
                  </code>{" "}
                  environment variables.
                </p>
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#2563EB]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                      Current Login Email
                    </h2>
                    <p className="text-xs text-slate-500">
                      This is the email address used on the admin sign-in screen.
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-sm text-[#0B0F19]">
                  {loadingAccount ? "Loading..." : currentEmail || "Unavailable"}
                </span>
              </div>
            </section>

            {/* Change Email */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#2563EB]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                    Change Login Email
                  </h2>
                  <p className="text-xs text-slate-500">
                    You may need to confirm the new address by email before it becomes active.
                  </p>
                </div>
              </div>

              {emailError && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{emailError}</span>
                </div>
              )}
              {emailSuccess && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{emailSuccess}</span>
                </div>
              )}

              <form onSubmit={handleEmailChange} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-email"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    New Email Address
                  </label>
                  <input
                    id="new-email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={emailBusy || loadingAccount}
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="new-owner@company.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB] disabled:bg-slate-50"
                  />
                </div>
                <PasswordField
                  id="email-current-password"
                  label="Current Password"
                  value={emailCurrentPassword}
                  onChange={setEmailCurrentPassword}
                  autoComplete="current-password"
                  placeholder="Confirm with your current password"
                  disabled={emailBusy || loadingAccount}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={emailBusy || loadingAccount}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
                  >
                    {emailBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                    {emailBusy ? "Updating..." : "Update Email"}
                  </button>
                </div>
              </form>
            </section>

            {/* Change Password */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#2563EB]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                    Change Password
                  </h2>
                  <p className="text-xs text-slate-500">
                    Use at least 8 characters. You will stay signed in on this device.
                  </p>
                </div>
              </div>

              {passwordError && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}
              {passwordSuccess && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <PasswordField
                  id="password-current"
                  label="Current Password"
                  value={passwordCurrent}
                  onChange={setPasswordCurrent}
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  disabled={passwordBusy || loadingAccount}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <PasswordField
                    id="new-password"
                    label="New Password"
                    value={newPassword}
                    onChange={setNewPassword}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    disabled={passwordBusy || loadingAccount}
                  />
                  <PasswordField
                    id="confirm-password"
                    label="Confirm New Password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    autoComplete="new-password"
                    placeholder="Repeat the new password"
                    disabled={passwordBusy || loadingAccount}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={passwordBusy || loadingAccount}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
                  >
                    {passwordBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <KeyRound className="h-4 w-4" />
                    )}
                    {passwordBusy ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-800">Forgot your password or email?</p>
              <p className="mt-1">
                Sign out and choose{" "}
                <Link
                  href="/admin/login"
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Forgot password?
                </Link>{" "}
                on the admin sign-in page. A password reset link will be sent to the email address
                on file. If you lost access to that email address, the project owner must update the
                account from the Supabase Dashboard under Authentication → Users.
              </p>
            </section>
          </>
        )}
      </div>
    </AdminShell>
  );
}
