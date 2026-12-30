"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, Copy, Check, Settings2, Send } from "lucide-react";
import type { InquiryType, Product } from "@/types/database";
import { useStore } from "@/components/providers/StoreProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  buildWhatsAppHref,
  buildWhatsAppMessage,
  isWhatsAppConfigured,
} from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

interface WhatsAppButtonProps {
  product?: Product | null;
  inquiryType?: InquiryType;
  label?: string;
  customNote?: string;
  variant?: "primary" | "dark" | "outline" | "ghost" | "whatsapp";
  size?: "sm" | "md" | "lg";
  className?: string;
  fullWidth?: boolean;
}

export function WhatsAppButton({
  product = null,
  inquiryType = product ? "product" : "general",
  label,
  customNote,
  variant = "whatsapp",
  size = "md",
  className,
  fullWidth = false,
}: WhatsAppButtonProps) {
  const { settings, submitInquiry, notify } = useStore();
  const { t } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState(customNote || "");
  const [submitted, setSubmitted] = useState(false);

  const configured = isWhatsAppConfigured(settings);
  const productUrl =
    typeof window !== "undefined" && product
      ? `${window.location.origin}/products/${product.slug}`
      : undefined;

  const message = buildWhatsAppMessage({
    businessName: settings.business_name,
    inquiryType,
    product,
    productUrl,
    customNote: note || customNote,
  });

  const waHref = buildWhatsAppHref(settings.whatsapp_number, message);

  const buttonLabel =
    label ||
    (inquiryType === "negotiation"
      ? t.common.negotiate
      : inquiryType === "availability"
        ? t.common.checkStock
        : product
          ? t.common.inquireWa
          : t.common.chatWa);

  const handleClick = async () => {
    if (configured && waHref) {
      await submitInquiry({
        product_id: product?.id ?? null,
        product_name: product?.name ?? null,
        product_reference: product?.reference_id ?? null,
        product_price_etb: product?.price_etb ?? null,
        inquiry_type: inquiryType,
        customer_name: null,
        customer_phone: null,
        message,
      });
      window.open(waHref, "_blank", "noopener,noreferrer");
      notify("Inquiry prepared in WhatsApp", "success");
    } else {
      setSubmitted(false);
      setModalOpen(true);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      notify(t.whatsapp.copied, "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify("Could not copy message automatically", "error");
    }
  };

  const handleLogDemoInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitInquiry({
      product_id: product?.id ?? null,
      product_name: product?.name ?? null,
      product_reference: product?.reference_id ?? null,
      product_price_etb: product?.price_etb ?? null,
      inquiry_type: inquiryType,
      customer_name: customerName.trim() || "Storefront Visitor",
      customer_phone: customerPhone.trim() || null,
      message,
    });
    setSubmitted(true);
    notify(t.whatsapp.saveBtn, "success");
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 cursor-pointer active:scale-[0.98]",
          size === "sm" && "px-3.5 py-2 text-xs",
          size === "md" && "px-5 py-3 text-sm",
          size === "lg" && "px-6 py-3.5 text-[15px]",
          variant === "whatsapp" &&
            "bg-[#0B0F19] text-white hover:bg-[#162033] shadow-sm border border-transparent",
          variant === "primary" &&
            "bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm",
          variant === "dark" &&
            "bg-white text-[#0B0F19] hover:bg-slate-100 shadow-sm",
          variant === "outline" &&
            "border border-slate-200 bg-white text-[#0B0F19] hover:border-slate-300 hover:bg-slate-50",
          variant === "ghost" &&
            "bg-white/10 text-white border border-white/15 hover:bg-white/15 backdrop-blur-md",
          fullWidth && "w-full",
          className
        )}
      >
        <MessageCircle
          className={cn(
            "shrink-0",
            size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
            variant === "whatsapp" ? "text-emerald-400" : variant === "outline" ? "text-emerald-600" : ""
          )}
        />
        <span>{buttonLabel}</span>
      </button>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.whatsapp.previewTitle}
        subtitle={t.whatsapp.previewSub}
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
            <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">{t.whatsapp.placeholderTitle}</p>
              <p className="mt-0.5 text-amber-800">
                {t.whatsapp.placeholderBody}{" "}
                <Link
                  href="/admin/settings"
                  onClick={() => setModalOpen(false)}
                  className="font-semibold underline underline-offset-2"
                >
                  {t.whatsapp.configureLink}
                </Link>
                .
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t.whatsapp.generatedLabel}
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.whatsapp.copied : t.whatsapp.copy}
              </button>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-sans text-[13px] leading-relaxed text-slate-800">
              {message}
            </pre>
          </div>

          {!submitted ? (
            <form onSubmit={handleLogDemoInquiry} className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-600">
                {t.whatsapp.recordHint}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.whatsapp.namePlaceholder}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={t.whatsapp.phonePlaceholder}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.whatsapp.notePlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  {t.common.close}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B0F19] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#182236]"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t.whatsapp.saveBtn}
                </button>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              {t.whatsapp.savedMsg}{" "}
              <Link
                href="/admin/inquiries"
                onClick={() => setModalOpen(false)}
                className="font-semibold underline"
              >
                {t.whatsapp.inquiriesLink}
              </Link>
              .
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
