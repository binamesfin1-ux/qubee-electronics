# Qubee Electronics — Deployment & Backend Setup Guide

This platform runs out of the box in **Demonstration Preview Mode** (using clearly marked sample products and local browser persistence) and transitions seamlessly to **Production Mode** once connected to Supabase.

## 1. Prerequisites
- Node.js 20+ (tested on Node 24)
- A Supabase project (PostgreSQL + Auth + Storage)
- A hosting platform such as Vercel

## 2. Environment Variables
Copy `.env.example` to `.env.local` (or set in your Vercel dashboard):

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

> **Security:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code or prefix it with `NEXT_PUBLIC_`.

## 3. Database Migration & Row Level Security
1. Open the **SQL Editor** inside your Supabase project dashboard.
2. Paste and execute [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. This creates:
   - All domain tables (`profiles`, `categories`, `brands`, `products`, `product_images`, `product_specifications`, `inventory_events`, `promotions`, `inquiries`, `business_settings`)
   - Indexes & `updated_at` triggers
   - Strict **Row Level Security (RLS)** policies (public read only for published items & public settings; private admin/staff writes)
   - Public-read, admin-write `product-images` Storage bucket (5MB max, JPEG/PNG/WebP/AVIF)

## 4. Create the Owner Account
1. In **Supabase → Authentication → Users**, create the owner account email/password.
2. In SQL Editor, promote that user to `owner`:
   ```sql
   insert into public.profiles (id, email, full_name, role)
   values ('<AUTH_USER_UUID>', 'owner@yourdomain.com', 'Qubee Owner', 'owner')
   on conflict (id) do update set role = 'owner';
   ```
3. Once environment variables are set, `src/middleware.ts` automatically protects `/admin/*` routes and redirects unauthenticated visitors to `/admin/login`.

## 5. Configure Official Business Details
After signing into `/admin/settings`:
- Enter the verified **WhatsApp Business number** (country code + digits, e.g., `2519XXXXXXXX`).
- Add official store address, business hours, phone numbers, email, and Google Maps URL.
- Disable **Display demonstration announcement bar** once real inventory replaces sample records.

## 6. Local Development & Production Build
```bash
npm install --legacy-peer-deps
npm run typecheck
npm run build
npm run start
```
