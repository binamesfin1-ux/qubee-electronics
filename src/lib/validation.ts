import { z } from "zod";

export const adminEmailSchema = z
  .string()
  .trim()
  .min(1, "Email address is required")
  .max(254, "Email address is too long")
  .email("Enter a valid email address");

export const adminPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer");

export const productConditionSchema = z.enum([
  "brand_new",
  "dubai_used",
  "refurbished",
]);

export const stockStatusSchema = z.enum([
  "available",
  "reserved",
  "sold",
  "out_of_stock",
]);

export const productTypeSchema = z.enum([
  "laptop",
  "desktop",
  "monitor",
  "printer",
  "storage",
  "charger",
  "accessory",
  "component",
]);

export const productSchema = z.object({
  name: z.string().trim().min(3, "Product name is required").max(160),
  reference_id: z.string().trim().min(3, "Reference ID is required").max(40),
  brand_name: z.string().trim().min(1, "Brand is required").max(80),
  category_slug: z.string().trim().min(1, "Category is required"),
  product_type: productTypeSchema,
  model: z.string().trim().min(1, "Model is required").max(100),
  condition: productConditionSchema,
  price_etb: z.coerce.number().min(0, "Price must be 0 or greater").max(100_000_000),
  original_price_etb: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(100_000_000).nullable()
  ),
  is_negotiable: z.boolean().default(true),
  stock_status: stockStatusSchema.default("available"),
  quantity: z.coerce.number().int().min(0).max(10000).default(1),
  short_description: z.string().trim().max(280).default(""),
  description: z.string().trim().max(4000).default(""),
  warranty_info: z.string().trim().max(280).nullable().default(null),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  is_demo: z.boolean().default(true),
  specs: z.record(z.string(), z.string().optional()).default({}),
  condition_details: z
    .object({
      cosmetic_grade: z.string().trim().max(120).nullable().optional(),
      functional_condition: z.string().trim().max(240).nullable().optional(),
      battery_health: z.string().trim().max(120).nullable().optional(),
      included_accessories: z.array(z.string().trim()).optional(),
      known_defects: z.string().trim().max(500).nullable().optional(),
      inspection_notes: z.string().trim().max(1000).nullable().optional(),
      inspection_verified: z.boolean().optional(),
    })
    .nullable()
    .optional(),
});

export const inquirySchema = z.object({
  product_id: z.string().nullable().optional(),
  product_name: z.string().max(160).nullable().optional(),
  product_reference: z.string().max(60).nullable().optional(),
  product_price_etb: z.number().nullable().optional(),
  inquiry_type: z.enum(["general", "product", "negotiation", "availability"]),
  customer_name: z.string().trim().max(100).nullable().optional(),
  customer_phone: z.string().trim().max(40).nullable().optional(),
  message: z.string().trim().min(5, "Message is too short").max(2000),
});

export const businessSettingsSchema = z.object({
  business_name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().max(180),
  store_description: z.string().trim().max(1500),
  whatsapp_number: z.string().trim().max(24),
  phone_primary: z.string().trim().max(40),
  phone_secondary: z.string().trim().max(40),
  email: z.string().trim().max(120),
  address: z.string().trim().max(300),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  google_maps_url: z.string().trim().max(400),
  business_hours: z.string().trim().max(240),
  instagram_url: z.string().trim().max(300),
  telegram_url: z.string().trim().max(300),
  tiktok_url: z.string().trim().max(300),
  facebook_url: z.string().trim().max(300),
  show_demo_banner: z.boolean(),
});
