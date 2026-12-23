-- Bug to Release — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor when ready to switch from local JSON storage.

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

-- Enable Row Level Security (adjust policies as needed for your deployment)
alter table public.ebook_orders enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.resource_leads enable row level security;

create policy "Allow public insert on ebook_orders"
  on public.ebook_orders for insert with check (true);
create policy "Allow public read/update on ebook_orders"
  on public.ebook_orders for select using (true);
create policy "Allow public update on ebook_orders"
  on public.ebook_orders for update using (true);

create policy "Allow public insert on newsletter_subscribers"
  on public.newsletter_subscribers for insert with check (true);
create policy "Allow public read on newsletter_subscribers"
  on public.newsletter_subscribers for select using (true);

create policy "Allow public insert on resource_leads"
  on public.resource_leads for insert with check (true);
create policy "Allow public read on resource_leads"
  on public.resource_leads for select using (true);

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

alter table public.blog_posts enable row level security;

create policy "Allow public read on blog_posts"
  on public.blog_posts for select using (true);
create policy "Allow public write on blog_posts"
  on public.blog_posts for all using (true) with check (true);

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

alter table public.ebooks enable row level security;
alter table public.free_resources enable row level security;
alter table public.uploaded_files enable row level security;

create policy "Allow public read on ebooks"
  on public.ebooks for select using (true);
create policy "Allow public write on ebooks"
  on public.ebooks for all using (true) with check (true);

create policy "Allow public read on free_resources"
  on public.free_resources for select using (true);
create policy "Allow public write on free_resources"
  on public.free_resources for all using (true) with check (true);

create policy "Allow public read on uploaded_files"
  on public.uploaded_files for select using (true);
create policy "Allow public write on uploaded_files"
  on public.uploaded_files for all using (true) with check (true);

