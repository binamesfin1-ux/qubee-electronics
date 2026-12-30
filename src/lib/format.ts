import type {
  BusinessSettings,
  InquiryType,
  Product,
  ProductCondition,
  ProductType,
  StockStatus,
} from "@/types/database";

export function formatETB(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `ETB ${safe.toLocaleString("en-US")}`;
}

export function getConditionMeta(condition: ProductCondition): {
  label: string;
  shortLabel: string;
  description: string;
  className: string;
  darkClassName: string;
} {
  switch (condition) {
    case "brand_new":
      return {
        label: "Brand New",
        shortLabel: "New",
        description: "Factory-sealed retail unit, unactivated.",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
        darkClassName: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
      };
    case "dubai_used":
      return {
        label: "Dubai Used",
        shortLabel: "Dubai Used",
        description: "Pre-owned import. Inspect physical notes before purchase.",
        className: "bg-amber-50 text-amber-800 border-amber-200/90",
        darkClassName: "bg-amber-500/15 text-amber-200 border-amber-400/30",
      };
    case "refurbished":
      return {
        label: "Refurbished",
        shortLabel: "Refurbished",
        description: "Professionally reconditioned unit.",
        className: "bg-sky-50 text-sky-700 border-sky-200/80",
        darkClassName: "bg-sky-500/15 text-sky-300 border-sky-400/30",
      };
  }
}

export function getStockMeta(status: StockStatus): {
  label: string;
  dotColor: string;
  badgeClass: string;
  isAvailable: boolean;
} {
  switch (status) {
    case "available":
      return {
        label: "Available",
        dotColor: "bg-emerald-500",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        isAvailable: true,
      };
    case "reserved":
      return {
        label: "Reserved",
        dotColor: "bg-amber-500",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
        isAvailable: false,
      };
    case "sold":
      return {
        label: "Sold",
        dotColor: "bg-slate-400",
        badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
        isAvailable: false,
      };
    case "out_of_stock":
      return {
        label: "Out of Stock",
        dotColor: "bg-rose-500",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
        isAvailable: false,
      };
  }
}

export interface SpecFieldDef {
  key: string;
  label: string;
  group: "core" | "display" | "connectivity" | "physical" | "media";
}

export const SPEC_FIELDS_BY_TYPE: Record<ProductType, SpecFieldDef[]> = {
  laptop: [
    { key: "processor", label: "Processor", group: "core" },
    { key: "processor_generation", label: "Generation", group: "core" },
    { key: "ram", label: "Memory (RAM)", group: "core" },
    { key: "storage", label: "Storage", group: "core" },
    { key: "graphics", label: "Graphics", group: "core" },
    { key: "display_size", label: "Display Size", group: "display" },
    { key: "resolution", label: "Resolution", group: "display" },
    { key: "refresh_rate", label: "Refresh Rate", group: "display" },
    { key: "panel_type", label: "Panel Type", group: "display" },
    { key: "operating_system", label: "Operating System", group: "core" },
    { key: "battery", label: "Battery Info", group: "physical" },
    { key: "ports", label: "Ports", group: "connectivity" },
    { key: "weight", label: "Weight", group: "physical" },
    { key: "color", label: "Finish / Color", group: "physical" },
  ],
  desktop: [
    { key: "processor", label: "Processor", group: "core" },
    { key: "processor_generation", label: "Generation", group: "core" },
    { key: "ram", label: "Memory (RAM)", group: "core" },
    { key: "storage", label: "Storage", group: "core" },
    { key: "graphics", label: "Graphics", group: "core" },
    { key: "motherboard", label: "Motherboard", group: "core" },
    { key: "power_supply", label: "Power Supply", group: "physical" },
    { key: "form_factor", label: "Form Factor", group: "physical" },
    { key: "operating_system", label: "Operating System", group: "core" },
    { key: "ports", label: "Ports / Expansion", group: "connectivity" },
    { key: "color", label: "Chassis Color", group: "physical" },
  ],
  monitor: [
    { key: "display_size", label: "Screen Size", group: "display" },
    { key: "resolution", label: "Resolution", group: "display" },
    { key: "panel_type", label: "Panel Type", group: "display" },
    { key: "refresh_rate", label: "Refresh Rate", group: "display" },
    { key: "response_time", label: "Response Time", group: "display" },
    { key: "brightness", label: "Brightness", group: "display" },
    { key: "aspect_ratio", label: "Aspect Ratio", group: "display" },
    { key: "ports", label: "Inputs & Ports", group: "connectivity" },
    { key: "stand_adjustment", label: "Ergonomics / Stand", group: "physical" },
    { key: "color", label: "Color", group: "physical" },
  ],
  printer: [
    { key: "printer_type", label: "Printer Type", group: "core" },
    { key: "print_speed", label: "Print Speed", group: "media" },
    { key: "print_resolution", label: "Print Resolution", group: "media" },
    { key: "duplex", label: "Duplex Printing", group: "media" },
    { key: "paper_sizes", label: "Paper Sizes", group: "media" },
    { key: "connectivity", label: "Connectivity", group: "connectivity" },
    { key: "toner_model", label: "Toner / Ink Reference", group: "media" },
    { key: "dimensions", label: "Dimensions", group: "physical" },
    { key: "weight", label: "Weight", group: "physical" },
  ],
  storage: [
    { key: "capacity", label: "Capacity", group: "core" },
    { key: "storage_interface", label: "Interface", group: "connectivity" },
    { key: "form_factor", label: "Form Factor", group: "physical" },
    { key: "read_speed", label: "Max Read Speed", group: "core" },
    { key: "write_speed", label: "Max Write Speed", group: "core" },
    { key: "compatibility", label: "Compatibility", group: "connectivity" },
    { key: "dimensions", label: "Dimensions", group: "physical" },
  ],
  charger: [
    { key: "wattage", label: "Power Output", group: "core" },
    { key: "connector_type", label: "Connector Type", group: "connectivity" },
    { key: "compatibility", label: "Compatibility", group: "connectivity" },
    { key: "ports", label: "Ports Included", group: "connectivity" },
    { key: "color", label: "Color", group: "physical" },
    { key: "weight", label: "Weight", group: "physical" },
  ],
  accessory: [
    { key: "connectivity", label: "Connectivity", group: "connectivity" },
    { key: "compatibility", label: "Compatibility", group: "connectivity" },
    { key: "material", label: "Material / Build", group: "physical" },
    { key: "dimensions", label: "Dimensions", group: "physical" },
    { key: "color", label: "Color", group: "physical" },
    { key: "battery", label: "Power / Battery", group: "physical" },
  ],
  component: [
    { key: "capacity", label: "Capacity / Spec", group: "core" },
    { key: "storage_interface", label: "Interface / Socket", group: "connectivity" },
    { key: "compatibility", label: "Compatibility", group: "connectivity" },
    { key: "form_factor", label: "Form Factor", group: "physical" },
    { key: "dimensions", label: "Dimensions", group: "physical" },
  ],
};

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 ? digits : "";
}

export function isWhatsAppConfigured(settings: Pick<BusinessSettings, "whatsapp_number">): boolean {
  return Boolean(sanitizeWhatsAppNumber(settings.whatsapp_number));
}

export function buildWhatsAppMessage(params: {
  businessName: string;
  inquiryType: InquiryType;
  product?: Product | null;
  productUrl?: string;
  customNote?: string;
}): string {
  const { businessName, inquiryType, product, productUrl, customNote } = params;

  if (!product) {
    if (customNote?.trim()) {
      return `Hello ${businessName}. ${customNote.trim()}`;
    }
    return `Hello ${businessName}. I would like to inquire about your current electronics inventory and pricing.`;
  }

  const cond = getConditionMeta(product.condition).label;
  const price = formatETB(product.price_etb);
  const demoPrefix = product.is_demo ? "[Demo Catalog Reference] " : "";

  const opening =
    inquiryType === "negotiation"
      ? `Hello ${businessName}. I am interested in negotiating the price for the ${product.name}.`
      : inquiryType === "availability"
        ? `Hello ${businessName}. Could you confirm whether the ${product.name} is currently available?`
        : `Hello ${businessName}. I am interested in the ${product.name}. Could you confirm its availability and provide more information?`;

  const lines = [
    `${demoPrefix}${opening}`,
    "",
    `• Model: ${product.model}`,
    `• Condition: ${cond}`,
    `• Listed Price: ${price}${product.is_negotiable ? " (Negotiable)" : ""}`,
    `• Reference ID: ${product.reference_id}`,
  ];

  if (productUrl) {
    lines.push(`• Link: ${productUrl}`);
  }
  if (customNote?.trim()) {
    lines.push("", `Note: ${customNote.trim()}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppHref(
  rawPhone: string,
  message: string
): string | null {
  const digits = sanitizeWhatsAppNumber(rawPhone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getPrimaryImage(product: Product): { url: string; alt: string } {
  const primary = product.images.find((i) => i.is_primary) || product.images[0];
  return {
    url: primary?.url || "/images/prod-hp-elitebook.jpg",
    alt: primary?.alt || product.name,
  };
}

export function getHighlightSpecs(product: Product): Array<{ label: string; value: string }> {
  const defs = SPEC_FIELDS_BY_TYPE[product.product_type] || [];
  const items: Array<{ label: string; value: string }> = [];
  for (const def of defs) {
    const val = product.specs?.[def.key];
    if (val && val.trim().length > 0) {
      items.push({ label: def.label, value: val.trim() });
    }
    if (items.length >= 3) break;
  }
  return items;
}
