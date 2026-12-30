-- ==============================================================================
-- QUBEE ELECTRONICS — Initial PostgreSQL + Supabase Migration
-- Run this migration inside Supabase SQL Editor or via `supabase db push`.
-- Enforces strict Row Level Security (RLS) across every table and Storage.
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- ENUMS
-- ------------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('owner', 'admin', 'staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_condition as enum ('brand_new', 'dubai_used', 'refurbished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.stock_status as enum ('available', 'reserved', 'sold', 'out_of_stock');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_type as enum (
    'laptop', 'desktop', 'monitor', 'printer', 'storage', 'charger', 'accessory', 'component'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inquiry_type as enum ('general', 'product', 'negotiation', 'availability');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inquiry_status as enum ('new', 'contacted', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.promotion_placement as enum (
    'hero_banner', 'announcement_bar', 'mid_page_spotlight', 'collection_banner'
  );
exception when duplicate_object then null; end $$;

-- ------------------------------------------------------------------------------
-- UPDATED_AT TRIGGER HELPER
-- ------------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- TABLES
-- ------------------------------------------------------------------------------

-- 1. Profiles (extends auth.users with role)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Role helper functions (SECURITY DEFINER to avoid recursive RLS lookups)
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('owner', 'admin')
  );
$$;

create or replace function public.is_staff_or_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('owner', 'admin', 'staff')
  );
$$;

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text not null,
  description text not null default '',
  product_type public.product_type not null,
  image_url text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Brands
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  country text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  slug text not null unique,
  name text not null,
  brand_id uuid not null references public.brands(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  product_type public.product_type not null,
  model text not null,
  condition public.product_condition not null,
  condition_details jsonb,
  price_etb numeric(12, 2) not null check (price_etb >= 0),
  original_price_etb numeric(12, 2) check (original_price_etb is null or original_price_etb > price_etb),
  is_negotiable boolean not null default true,
  stock_status public.stock_status not null default 'available',
  quantity integer not null default 1 check (quantity >= 0),
  short_description text not null default '',
  description text not null default '',
  warranty_info text,
  specs jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  is_demo boolean not null default false,
  popularity_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_brand on public.products(brand_id);
create index if not exists idx_products_condition on public.products(condition);
create index if not exists idx_products_status on public.products(stock_status);
create index if not exists idx_products_price on public.products(price_etb);
create index if not exists idx_products_published_featured on public.products(is_published, is_featured);
create index if not exists idx_products_specs_gin on public.products using gin(specs);

-- 5. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null default '',
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images(product_id);

-- 6. Product Specifications (normalized key-value for analytics/structured queries)
create table if not exists public.product_specifications (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  spec_key text not null,
  spec_label text not null,
  spec_value text not null,
  sort_order integer not null default 0,
  unique (product_id, spec_key)
);

-- 7. Inventory Events (audit trail)
create table if not exists public.inventory_events (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_ref text not null,
  previous_status public.stock_status,
  new_status public.stock_status not null,
  previous_price_etb numeric(12, 2),
  new_price_etb numeric(12, 2),
  note text not null default '',
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null default 'System',
  created_at timestamptz not null default now()
);

create index if not exists idx_inventory_events_product on public.inventory_events(product_id);
create index if not exists idx_inventory_events_created on public.inventory_events(created_at desc);

-- 8. Promotions
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  badge_text text,
  cta_label text not null default 'Explore Collection',
  cta_href text not null default '/products',
  placement public.promotion_placement not null default 'collection_banner',
  discount_note text,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Inquiries (WhatsApp-initiated leads)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  product_name text,
  product_reference text,
  product_price_etb numeric(12, 2),
  inquiry_type public.inquiry_type not null default 'product',
  customer_name text,
  customer_phone text,
  message text not null,
  status public.inquiry_status not null default 'new',
  staff_notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_status on public.inquiries(status);
create index if not exists idx_inquiries_created on public.inquiries(created_at desc);

-- 10. Business Settings (single row configuration)
create table if not exists public.business_settings (
  id text primary key default 'default' check (id = 'default'),
  business_name text not null default 'Qubee Electronics',
  tagline text not null default 'Precision Technology. Curated for Addis Ababa.',
  store_description text not null default '',
  whatsapp_number text not null default '',
  phone_primary text not null default '',
  phone_secondary text not null default '',
  email text not null default '',
  address text not null default '',
  city text not null default 'Addis Ababa',
  country text not null default 'Ethiopia',
  google_maps_url text not null default '',
  business_hours text not null default '',
  instagram_url text not null default '',
  telegram_url text not null default '',
  tiktok_url text not null default '',
  facebook_url text not null default '',
  show_demo_banner boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Attach updated_at triggers
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_promotions_updated_at on public.promotions;
create trigger trg_promotions_updated_at before update on public.promotions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_settings_updated_at on public.business_settings;
create trigger trg_settings_updated_at before update on public.business_settings
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_specifications enable row level security;
alter table public.inventory_events enable row level security;
alter table public.promotions enable row level security;
alter table public.inquiries enable row level security;
alter table public.business_settings enable row level security;

-- Profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Admins can manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Categories & Brands (public read, admin write)
create policy "Public read active categories" on public.categories
  for select using (is_active = true or public.is_staff_or_admin());
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read brands" on public.brands
  for select using (true);
create policy "Admins manage brands" on public.brands
  for all using (public.is_admin()) with check (public.is_admin());

-- Products (public read published only, admin/staff write)
create policy "Public read published products" on public.products
  for select using (is_published = true or public.is_staff_or_admin());
create policy "Admins create products" on public.products
  for insert with check (public.is_admin());
create policy "Staff and admins update products" on public.products
  for update using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Admins delete products" on public.products
  for delete using (public.is_admin());

-- Product Images & Specs (follow published product visibility)
create policy "Public read published product images" on public.product_images
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_published = true or public.is_staff_or_admin())
    )
  );
create policy "Admins manage product images" on public.product_images
  for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "Public read published product specs" on public.product_specifications
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_published = true or public.is_staff_or_admin())
    )
  );
create policy "Admins manage product specs" on public.product_specifications
  for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

-- Inventory Events (admin/staff only — private)
create policy "Staff and admins view inventory events" on public.inventory_events
  for select using (public.is_staff_or_admin());
create policy "Staff and admins insert inventory events" on public.inventory_events
  for insert with check (public.is_staff_or_admin());

-- Promotions (public read active, admin write)
create policy "Public read active promotions" on public.promotions
  for select using (is_active = true or public.is_staff_or_admin());
create policy "Admins manage promotions" on public.promotions
  for all using (public.is_admin()) with check (public.is_admin());

-- Inquiries (public can INSERT only; private read/update for staff & admins)
create policy "Public submit inquiries" on public.inquiries
  for insert with check (length(trim(message)) > 0 and length(message) <= 2000);
create policy "Staff and admins read inquiries" on public.inquiries
  for select using (public.is_staff_or_admin());
create policy "Staff and admins update inquiries" on public.inquiries
  for update using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
create policy "Admins delete inquiries" on public.inquiries
  for delete using (public.is_admin());

-- Business Settings (public read, admin write)
create policy "Public read business settings" on public.business_settings
  for select using (true);
create policy "Admins update business settings" on public.business_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET: product-images
-- ------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5MB max per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "Public read product images bucket" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "Staff and admins upload product images" on storage.objects
  for insert with check (
    bucket_id = 'product-images' and public.is_staff_or_admin()
  );

create policy "Admins delete product images" on storage.objects
  for delete using (
    bucket_id = 'product-images' and public.is_admin()
  );

-- ------------------------------------------------------------------------------
-- EXPLICIT ROLE GRANTS (Required on newer Supabase projects; guarded by RLS)
-- ------------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on table
  public.categories,
  public.brands,
  public.products,
  public.product_images,
  public.product_specifications,
  public.promotions,
  public.business_settings
to anon;

grant insert on table public.inquiries to anon;

grant select, insert, update, delete on table
  public.profiles,
  public.categories,
  public.brands,
  public.products,
  public.product_images,
  public.product_specifications,
  public.inventory_events,
  public.promotions,
  public.inquiries,
  public.business_settings
to authenticated;
