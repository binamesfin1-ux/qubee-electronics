-- ==============================================================================
-- QUBEE ELECTRONICS — 002 Grants + Base Seed Data
-- Run this ONCE inside Supabase SQL Editor (fixes PostgreSQL 42501 permission
-- errors on newer Supabase projects where anon/authenticated need explicit GRANTs).
-- All row-level access remains strictly guarded by Row Level Security (RLS).
-- ==============================================================================

grant usage on schema public to anon, authenticated;

-- Public storefront read privileges (RLS enforces is_published / is_active)
grant select on table
  public.categories,
  public.brands,
  public.products,
  public.product_images,
  public.product_specifications,
  public.promotions,
  public.business_settings
to anon;

-- Public visitors may submit inquiries (cannot read or modify them)
grant insert on table public.inquiries to anon;

-- Authenticated users get table privileges, strictly filtered by RLS policies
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

-- Seed default business_settings row (idempotent)
insert into public.business_settings (id, business_name, city, country, show_demo_banner)
values ('default', 'Qubee Electronics', 'Addis Ababa', 'Ethiopia', true)
on conflict (id) do nothing;

-- Seed all 9 hardware categories (idempotent)
insert into public.categories (slug, name, short_name, description, product_type, image_url, sort_order, is_active)
values
  ('business-laptops', 'Business Laptops', 'Business', 'Enterprise-grade ultrabooks engineered for reliability, crisp keyboards, and all-day work across Addis Ababa.', 'laptop', '/images/prod-hp-elitebook.jpg', 1, true),
  ('student-laptops', 'Student Laptops', 'Student', 'Balanced, portable laptops suited for university coursework, programming, research, and daily mobility.', 'laptop', '/images/prod-macbook-pro.jpg', 2, true),
  ('gaming-laptops', 'Gaming Laptops', 'Gaming', 'Dedicated RTX graphics, high-refresh displays, and thermal engineering for gaming and 3D creative workloads.', 'laptop', '/images/prod-gaming-laptop.jpg', 3, true),
  ('desktop-computers', 'Desktop Computers', 'Desktops', 'Office towers, compact workstations, and upgradable desktop systems built for sustained performance.', 'desktop', '/images/prod-thinkpad.jpg', 4, true),
  ('monitors', 'Monitors', 'Monitors', 'IPS productivity displays, sharp QHD/4K panels, and ultra-thin bezel monitors for dual-screen workflows.', 'monitor', '/images/prod-macbook-pro.jpg', 5, true),
  ('printers', 'Printers', 'Printers', 'Dependable monochrome and multifunction office laser printers with economical toner availability.', 'printer', '/images/prod-printer.jpg', 6, true),
  ('storage-devices', 'Storage Devices', 'Storage', 'NVMe M.2 internal SSDs, portable external drives, and high-capacity backups for laptops and workstations.', 'storage', '/images/prod-ssd-storage.jpg', 7, true),
  ('chargers-accessories', 'Chargers & Accessories', 'Chargers & Gear', 'USB-C GaN adapters, laptop power bricks, multi-port hubs, keyboards, mice, and ergonomic stands.', 'charger', '/images/prod-ssd-storage.jpg', 8, true),
  ('computer-components', 'Computer Components', 'Components', 'Upgrade memory modules, cooling hardware, replacement power supplies, and workstation expansion parts.', 'component', '/images/prod-ssd-storage.jpg', 9, true)
on conflict (slug) do nothing;

-- Seed common hardware brands (idempotent)
insert into public.brands (slug, name, sort_order)
values
  ('hp', 'HP', 1),
  ('lenovo', 'Lenovo', 2),
  ('dell', 'Dell', 3),
  ('apple', 'Apple', 4),
  ('asus', 'ASUS', 5),
  ('acer', 'Acer', 6),
  ('samsung', 'Samsung', 7),
  ('canon', 'Canon', 8),
  ('anker', 'Anker', 9),
  ('logitech', 'Logitech', 10),
  ('crucial', 'Crucial', 11)
on conflict (slug) do nothing;
