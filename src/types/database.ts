export type UserRole = "owner" | "admin" | "staff";

export type ProductCondition = "brand_new" | "dubai_used" | "refurbished";

export type StockStatus = "available" | "reserved" | "sold" | "out_of_stock";

export type ProductType =
  | "laptop"
  | "desktop"
  | "monitor"
  | "printer"
  | "storage"
  | "charger"
  | "accessory"
  | "component";

export type InquiryType =
  | "general"
  | "product"
  | "negotiation"
  | "availability";

export type InquiryStatus = "new" | "contacted" | "closed";

export type PromotionPlacement =
  | "hero_banner"
  | "announcement_bar"
  | "mid_page_spotlight"
  | "collection_banner";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  product_type: ProductType;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  country?: string | null;
  sort_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductImageUpload extends ProductImage {
  file?: Blob | null;
}

export interface ConditionDetails {
  cosmetic_grade?: string | null;
  functional_condition?: string | null;
  battery_health?: string | null;
  included_accessories?: string[];
  known_defects?: string | null;
  inspection_notes?: string | null;
  inspection_verified?: boolean;
}

export interface ProductSpecs {
  // Laptop / Desktop shared
  processor?: string;
  processor_generation?: string;
  ram?: string;
  storage?: string;
  graphics?: string;
  display_size?: string;
  resolution?: string;
  refresh_rate?: string;
  panel_type?: string;
  operating_system?: string;
  battery?: string;
  ports?: string;
  weight?: string;
  color?: string;
  // Desktop specific
  form_factor?: string;
  power_supply?: string;
  motherboard?: string;
  // Monitor specific
  response_time?: string;
  brightness?: string;
  aspect_ratio?: string;
  stand_adjustment?: string;
  // Printer specific
  printer_type?: string;
  print_speed?: string;
  print_resolution?: string;
  connectivity?: string;
  paper_sizes?: string;
  duplex?: string;
  toner_model?: string;
  // Storage specific
  capacity?: string;
  storage_interface?: string;
  read_speed?: string;
  write_speed?: string;
  // Charger / Accessory / Component specific
  wattage?: string;
  connector_type?: string;
  compatibility?: string;
  dimensions?: string;
  material?: string;
  // Optional freeform extras
  [key: string]: string | undefined;
}

export interface Product {
  id: string;
  reference_id: string;
  slug: string;
  name: string;
  brand_id: string;
  brand_name: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  product_type: ProductType;
  model: string;
  condition: ProductCondition;
  condition_details: ConditionDetails | null;
  price_etb: number;
  original_price_etb: number | null;
  is_negotiable: boolean;
  stock_status: StockStatus;
  quantity: number;
  short_description: string;
  description: string;
  warranty_info: string | null;
  specs: ProductSpecs;
  images: ProductImage[];
  is_featured: boolean;
  is_published: boolean;
  is_demo: boolean;
  popularity_score: number;
  created_at: string;
  updated_at: string;
}

export interface InventoryEvent {
  id: string;
  product_id: string;
  product_name: string;
  product_ref: string;
  previous_status: StockStatus | null;
  new_status: StockStatus;
  previous_price_etb: number | null;
  new_price_etb: number | null;
  note: string;
  actor_name: string;
  created_at: string;
}

export interface Promotion {
  id: string;
  title: string;
  subtitle: string;
  badge_text: string | null;
  cta_label: string;
  cta_href: string;
  placement: PromotionPlacement;
  discount_note: string | null;
  is_active: boolean;
  is_demo: boolean;
  starts_at: string | null;
  ends_at: string | null;
  sort_order: number;
}

export interface Inquiry {
  id: string;
  product_id: string | null;
  product_name: string | null;
  product_reference: string | null;
  product_price_etb: number | null;
  inquiry_type: InquiryType;
  customer_name: string | null;
  customer_phone: string | null;
  message: string;
  status: InquiryStatus;
  staff_notes: string | null;
  created_at: string;
}

export interface BusinessSettings {
  id: string;
  business_name: string;
  tagline: string;
  store_description: string;
  whatsapp_number: string; // digits only with country code e.g. 2519... or empty if unconfigured
  phone_primary: string;
  phone_secondary: string;
  email: string;
  address: string;
  city: string;
  country: string;
  google_maps_url: string;
  business_hours: string;
  instagram_url: string;
  telegram_url: string;
  tiktok_url: string;
  facebook_url: string;
  show_demo_banner: boolean;
  updated_at: string;
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  brand?: string;
  condition?: ProductCondition | "all";
  status?: StockStatus | "all";
  minPrice?: number;
  maxPrice?: number;
  processor?: string;
  ram?: string;
  storage?: string;
  graphics?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  featured?: boolean;
}
