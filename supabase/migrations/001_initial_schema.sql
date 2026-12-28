-- ============================================================================
-- FITNESS ONE GYM — Optional External PostgreSQL / Supabase Migration Reference
-- ============================================================================
-- NOTE: The live application inside AI Studio uses Firebase Firestore + Google
-- Authentication (see firebase-applet-config.json and firestore.rules) because
-- Cloud SQL Developer Edition quota was exhausted on the host project.
-- This SQL migration mirrors the full 13-table bilingual schema with Row-Level
-- Security (RLS) for teams that later choose to migrate to Supabase/PostgreSQL.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. profiles (mirrors auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  preferred_lang text not null default 'ar' check (preferred_lang in ('ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. admin_roles (RBAC whitelist)
create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin', 'admin', 'editor')),
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Helper: check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = auth.uid()
      and ar.role in ('super_admin', 'admin', 'editor')
  );
$$;

-- Helper: check if current user is super_admin
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = auth.uid()
      and ar.role = 'super_admin'
  );
$$;

-- 3. website_settings (singleton public site config)
create table if not exists public.website_settings (
  id text primary key default 'public',
  brand_name text not null default 'FITNESS ONE GYM',
  slogan_ar text not null default 'لياقتك. قوتك. خيارك الأول.',
  slogan_en text not null default 'YOUR FITNESS. YOUR POWER. YOUR ONE.',
  hero_title_ar text not null default 'ابدأ التدريب اليوم',
  hero_title_en text not null default 'START TRAINING TODAY',
  hero_subtitle_ar text not null default 'بيئة تدريب متكاملة في قلب المنصورة، الدوحة.',
  hero_subtitle_en text not null default 'A complete training environment in the heart of Al Mansoura, Doha.',
  address_ar text not null default 'NEAR MAJLIS HYPERMARKET، الطريق الدائري الثالث، الدوحة، قطر',
  address_en text not null default 'NEAR MAJLIS HYPERMARKET, C Ring Road, Doha, Qatar',
  phone text not null default '+974 3120 2666',
  instagram_url text not null default 'https://www.instagram.com/fitnessone_qa/',
  maps_url text not null default 'https://maps.app.goo.gl/zQouDYrsKZPDocfBA',
  whatsapp_enabled boolean not null default false,
  whatsapp_number text not null default '',
  hours_confirmed boolean not null default false,
  hours_label_ar text not null default 'ساعات العمل قيد التأكيد من الإدارة',
  hours_label_en text not null default 'Opening hours pending management confirmation',
  seo_title_ar text not null default 'FITNESS ONE GYM – جيم في المنصورة الدوحة | قطر',
  seo_title_en text not null default 'FITNESS ONE GYM – Al Mansoura, Doha, Qatar',
  seo_desc_ar text not null default '',
  seo_desc_en text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- 4. translations (editable UI copy overrides)
create table if not exists public.translations (
  key text primary key,
  namespace text not null default 'common',
  value_ar text not null,
  value_en text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- 5. membership_plans (unpriced by default pending management confirmation)
create table if not exists public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text not null,
  duration_ar text not null,
  duration_en text not null,
  description_ar text not null default '',
  description_en text not null default '',
  price_label_ar text not null default 'السعر عند الاستفسار',
  price_label_en text not null default 'Price Upon Inquiry',
  price_confirmed boolean not null default false,
  features_ar text[] not null default '{}',
  features_en text[] not null default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. membership_inquiries (public write-only, admin read/manage)
create table if not exists public.membership_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 6 and 40),
  email text check (email is null or char_length(email) <= 160),
  plan_id uuid references public.membership_plans(id) on delete set null,
  plan_name text not null default 'General Inquiry',
  preferred_goal text not null default '',
  preferred_time text not null default '',
  message text not null default '' check (char_length(message) <= 2000),
  language text not null default 'ar' check (language in ('ar', 'en')),
  status text not null default 'new' check (status in ('new', 'contacted', 'followed_up', 'enrolled', 'archived')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. contact_messages (public write-only, admin read/manage)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 6 and 40),
  email text check (email is null or char_length(email) <= 160),
  subject text not null default '',
  message text not null check (char_length(message) between 2 and 2500),
  language text not null default 'ar' check (language in ('ar', 'en')),
  status text not null default 'unread' check (status in ('unread', 'read', 'replied', 'archived')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null default 'training' check (category in ('training', 'facility')),
  name_ar text not null,
  name_en text not null,
  summary_ar text not null default '',
  summary_en text not null default '',
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. trainers (Coach FAYIS transformation reference: BEFORE 72 KG | AFTER 59 KG)
create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text not null,
  role_ar text not null default 'مدرب',
  role_en text not null default 'Coach',
  bio_ar text not null default '',
  bio_en text not null default '',
  image_url text not null,
  before_weight_kg numeric(5,2),
  after_weight_kg numeric(5,2),
  is_transformation_verified boolean not null default false,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. gallery_categories
create table if not exists public.gallery_categories (
  id text primary key,
  label_ar text not null,
  label_en text not null,
  sort_order integer not null default 0
);

-- 11. gallery_images
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.gallery_categories(id) on delete restrict,
  image_url text not null,
  title_ar text not null,
  title_en text not null,
  caption_ar text not null default '',
  caption_en text not null default '',
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 12. promotions
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  body_ar text not null default '',
  body_en text not null default '',
  badge_ar text not null default '',
  badge_en text not null default '',
  cta_route text not null default 'memberships',
  is_active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. admin_activity_logs (append-only audit trail)
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  details text not null default '',
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_inquiries_status_created on public.membership_inquiries (status, created_at desc);
create index if not exists idx_messages_status_created on public.contact_messages (status, created_at desc);
create index if not exists idx_gallery_category_order on public.gallery_images (category_id, sort_order asc);
create index if not exists idx_services_active_order on public.services (is_active, sort_order asc);
create index if not exists idx_plans_active_order on public.membership_plans (is_active, sort_order asc);
create index if not exists idx_audit_logs_created on public.admin_activity_logs (created_at desc);

-- ============================================================================
-- Enable Row-Level Security (RLS) on every table
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.website_settings enable row level security;
alter table public.translations enable row level security;
alter table public.membership_plans enable row level security;
alter table public.membership_inquiries enable row level security;
alter table public.contact_messages enable row level security;
alter table public.services enable row level security;
alter table public.trainers enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_images enable row level security;
alter table public.promotions enable row level security;
alter table public.admin_activity_logs enable row level security;

-- profiles
create policy "profiles_self_or_admin_read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_self_update" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- admin_roles
create policy "admin_roles_admin_read" on public.admin_roles
  for select using (public.is_admin() or user_id = auth.uid());
create policy "admin_roles_super_admin_write" on public.admin_roles
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Public read / Admin write CMS tables
create policy "settings_public_read" on public.website_settings for select using (true);
create policy "settings_admin_write" on public.website_settings for all using (public.is_admin()) with check (public.is_admin());

create policy "translations_public_read" on public.translations for select using (true);
create policy "translations_admin_write" on public.translations for all using (public.is_admin()) with check (public.is_admin());

create policy "plans_public_active_read" on public.membership_plans
  for select using (is_active = true or public.is_admin());
create policy "plans_admin_write" on public.membership_plans
  for all using (public.is_admin()) with check (public.is_admin());

create policy "services_public_active_read" on public.services
  for select using (is_active = true or public.is_admin());
create policy "services_admin_write" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

create policy "trainers_public_visible_read" on public.trainers
  for select using (is_visible = true or public.is_admin());
create policy "trainers_admin_write" on public.trainers
  for all using (public.is_admin()) with check (public.is_admin());

create policy "gallery_cat_public_read" on public.gallery_categories for select using (true);
create policy "gallery_cat_admin_write" on public.gallery_categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "gallery_public_visible_read" on public.gallery_images
  for select using (is_visible = true or public.is_admin());
create policy "gallery_admin_write" on public.gallery_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "promotions_public_active_read" on public.promotions
  for select using (is_active = true or public.is_admin());
create policy "promotions_admin_write" on public.promotions
  for all using (public.is_admin()) with check (public.is_admin());

-- Public write-only PII queues / Admin read-manage
create policy "inquiries_public_insert" on public.membership_inquiries
  for insert with check (status = 'new' and admin_notes = '');
create policy "inquiries_admin_manage" on public.membership_inquiries
  for select using (public.is_admin());
create policy "inquiries_admin_update" on public.membership_inquiries
  for update using (public.is_admin()) with check (public.is_admin());
create policy "inquiries_admin_delete" on public.membership_inquiries
  for delete using (public.is_admin());

create policy "messages_public_insert" on public.contact_messages
  for insert with check (status = 'unread' and admin_notes = '');
create policy "messages_admin_manage" on public.contact_messages
  for select using (public.is_admin());
create policy "messages_admin_update" on public.contact_messages
  for update using (public.is_admin()) with check (public.is_admin());
create policy "messages_admin_delete" on public.contact_messages
  for delete using (public.is_admin());

-- Append-only admin activity logs
create policy "audit_logs_admin_read" on public.admin_activity_logs
  for select using (public.is_admin());
create policy "audit_logs_admin_insert" on public.admin_activity_logs
  for insert with check (public.is_admin());
