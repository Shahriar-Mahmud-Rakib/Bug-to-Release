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

