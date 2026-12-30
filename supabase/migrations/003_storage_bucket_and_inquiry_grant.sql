-- ==============================================================================
-- QUBEE ELECTRONICS — 003 Storage Bucket + Public Inquiry Grant
-- Run this in Supabase SQL Editor on the deployed project.
-- Safe to run multiple times.
-- ==============================================================================

-- Ensure the public product images bucket exists.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies (idempotent).
drop policy if exists "Public read product images bucket" on storage.objects;
create policy "Public read product images bucket" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "Staff and admins upload product images" on storage.objects;
create policy "Staff and admins upload product images" on storage.objects
  for insert with check (
    bucket_id = 'product-images' and public.is_staff_or_admin()
  );

drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects
  for delete using (
    bucket_id = 'product-images' and public.is_admin()
  );

-- Allow anonymous storefront visitors to submit inquiries.
grant insert on table public.inquiries to anon;
