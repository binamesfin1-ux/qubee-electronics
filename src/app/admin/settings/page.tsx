"use client";

import { useEffect, useState } from "react";
import { Save, RotateCcw, MessageCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useStore } from "@/components/providers/StoreProvider";
import { sanitizeWhatsAppNumber } from "@/lib/format";
import { businessSettingsSchema } from "@/lib/validation";

export default function AdminSettingsPage() {
  const { settings, updateSettings, resetDemoData, notify } = useStore();
  const [form, setForm] = useState(settings);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const cleanWa = sanitizeWhatsAppNumber(form.whatsapp_number);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = businessSettingsSchema.safeParse({
      business_name: form.business_name,
      tagline: form.tagline,
      store_description: form.store_description,
      whatsapp_number: form.whatsapp_number,
      phone_primary: form.phone_primary,
      phone_secondary: form.phone_secondary,
      email: form.email,
      address: form.address,
      city: form.city,
      country: form.country,
      google_maps_url: form.google_maps_url,
      business_hours: form.business_hours,
      instagram_url: form.instagram_url,
      telegram_url: form.telegram_url,
      tiktok_url: form.tiktok_url,
      facebook_url: form.facebook_url,
      show_demo_banner: form.show_demo_banner,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid settings values");
      return;
    }
    try {
      await updateSettings({
        ...parsed.data,
        whatsapp_number: parsed.data.whatsapp_number.replace(/\D/g, ""),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    }
  };

  return (
    <AdminShell
      title="Business Settings"
      subtitle="Configure official contact channels, WhatsApp number, and store details."
      actions={
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      }
    >
      <form onSubmit={handleSave} className="max-w-3xl space-y-6">
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* WhatsApp Configuration Highlight */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B0F19]">
                WhatsApp Commerce Number
              </h2>
              <p className="text-xs text-slate-500">
                International format with country code, digits only (e.g. 2519XXXXXXXX).
              </p>
            </div>
          </div>

          <input
            type="text"
            value={form.whatsapp_number}
            onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
            placeholder="2519XXXXXXXX"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 font-mono text-sm outline-none focus:border-[#2563EB]"
          />

          <div className="mt-3 flex items-center gap-2 text-xs">
            {cleanWa ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Active WhatsApp link: <code className="font-mono">wa.me/{cleanWa}</code>
              </span>
            ) : (
              <span className="text-amber-700">
                Not configured — inquiry buttons will safely display the message preview modal instead of broken links.
              </span>
            )}
          </div>
        </section>

        {/* Identity & Contact */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-base font-semibold text-[#0B0F19]">
            Identity & Store Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Business Name</label>
              <input
                type="text"
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Store Description</label>
              <textarea
                rows={3}
                value={form.store_description}
                onChange={(e) => setForm({ ...form, store_description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Primary Phone</label>
              <input
                type="text"
                value={form.phone_primary}
                onChange={(e) => setForm({ ...form, phone_primary: e.target.value })}
                placeholder="+251..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="info@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Physical Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Business Hours</label>
              <input
                type="text"
                value={form.business_hours}
                onChange={(e) => setForm({ ...form, business_hours: e.target.value })}
                placeholder="Mon–Sat, 9:00 AM – 7:00 PM"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Google Maps URL</label>
              <input
                type="url"
                value={form.google_maps_url}
                onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 pt-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.show_demo_banner}
              onChange={(e) => setForm({ ...form, show_demo_banner: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Display demonstration announcement bar across storefront
          </label>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            onClick={() => notify("Saving settings...", "info")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2563EB]"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
