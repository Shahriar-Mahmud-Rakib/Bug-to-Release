-- Bug to Release — Hardened Supabase PostgreSQL Schema, RLS & Indexes
-- Run this in your Supabase SQL Editor.

-- 1. TABLES
create table if not exists public.ebook_orders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  whatsapp text not null,
  book_id text not null,
  book_title text not null,
  amount_bdt integer not null,
  payment_method text not null check (payment_method in ('bKash', 'Rocket', 'Nagad')),
  transaction_id text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'footer',
  created_at timestamptz not null default now()
);

create table if not exists public.resource_leads (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text not null,
  resource_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  slug text primary key,
  title text not null,
  description text not null,
  content text not null,
  category text not null default 'Manual QA',
  tags jsonb not null default '[]'::jsonb,
  cover_image text,
  date text not null,
  author text not null default 'Bug to Release',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ebooks (
  id text primary key,
  slug text not null,
  series_label text not null,
  title text not null,
  subtitle text not null,
  description text not null,
  status text not null default 'available',
  badge text not null default 'Available Now',
  price_bdt integer not null default 199,
  original_price_bdt integer,
  price_usd numeric not null default 9.99,
  original_price_usd numeric,
  pages text,
  format text not null default 'PDF',
  highlights jsonb not null default '[]'::jsonb,
  chapters jsonb not null default '[]'::jsonb,
  gumroad_url text,
  download_url text,
  pdf_name text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.free_resources (
  id text primary key,
  title text not null,
  subtitle text not null,
  download_url text not null,
  file_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.uploaded_files (
  id text primary key,
  file_name text not null,
  mime_type text not null default 'application/pdf',
  size_bytes integer not null,
  data_base64 text not null,
  created_at timestamptz not null default now()
);

-- 2. INDEXES FOR LOAD & QUERY PERFORMANCE
create index if not exists idx_ebook_orders_status_created_at
  on public.ebook_orders (status, created_at desc);

create index if not exists idx_newsletter_subscribers_email_created_at
  on public.newsletter_subscribers (email, created_at desc);

create index if not exists idx_resource_leads_created_at
  on public.resource_leads (created_at desc);

create index if not exists idx_blog_posts_date
  on public.blog_posts (date desc);

-- 3. STRICT ROW LEVEL SECURITY (RLS)
alter table public.ebook_orders enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.resource_leads enable row level security;
alter table public.blog_posts enable row level security;
alter table public.ebooks enable row level security;
alter table public.free_resources enable row level security;
alter table public.uploaded_files enable row level security;

-- Drop any legacy permissive policies
drop policy if exists "Allow public insert on ebook_orders" on public.ebook_orders;
drop policy if exists "Allow public read/update on ebook_orders" on public.ebook_orders;
drop policy if exists "Allow public update on ebook_orders" on public.ebook_orders;

drop policy if exists "Allow public insert on newsletter_subscribers" on public.newsletter_subscribers;
drop policy if exists "Allow public read on newsletter_subscribers" on public.newsletter_subscribers;

drop policy if exists "Allow public insert on resource_leads" on public.resource_leads;
drop policy if exists "Allow public read on resource_leads" on public.resource_leads;

drop policy if exists "Allow public read on blog_posts" on public.blog_posts;
drop policy if exists "Allow public write on blog_posts" on public.blog_posts;

drop policy if exists "Allow public read on ebooks" on public.ebooks;
drop policy if exists "Allow public write on ebooks" on public.ebooks;

drop policy if exists "Allow public read on free_resources" on public.free_resources;
drop policy if exists "Allow public write on free_resources" on public.free_resources;

drop policy if exists "Allow public read on uploaded_files" on public.uploaded_files;
drop policy if exists "Allow public write on uploaded_files" on public.uploaded_files;

-- Public (anon) can ONLY INSERT into orders, subscribers, and leads (no SELECT/UPDATE/DELETE)
create policy "Anon insert only on ebook_orders"
  on public.ebook_orders for insert to anon with check (true);

create policy "Anon insert only on newsletter_subscribers"
  on public.newsletter_subscribers for insert to anon with check (true);

create policy "Anon insert only on resource_leads"
  on public.resource_leads for insert to anon with check (true);

-- Public (anon) can ONLY SELECT public catalog & blog content (no INSERT/UPDATE/DELETE)
create policy "Anon select only on blog_posts"
  on public.blog_posts for select to anon using (true);

create policy "Anon select only on ebooks"
  on public.ebooks for select to anon using (true);

create policy "Anon select only on free_resources"
  on public.free_resources for select to anon using (true);

create policy "Anon select only on uploaded_files"
  on public.uploaded_files for select to anon using (true);
