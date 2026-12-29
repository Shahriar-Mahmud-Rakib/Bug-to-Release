-- Bug to Release — Hardened Supabase PostgreSQL Schema, RLS & Indexes
-- Run this in your Supabase SQL Editor.

-- 1. TABLES
create table if not exists public.ebook_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text,
  name text not null,
  email text not null,
  whatsapp text not null,
  book_id text not null,
  book_slug text,
  book_title text not null,
  amount_bdt integer not null,
  coupon_code text,
  discount_amount integer not null default 0,
  payment_method text not null check (payment_method in ('bKash', 'Rocket', 'Nagad')),
  transaction_id text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  download_count integer not null default 0,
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
  storage_path text,
  pdf_name text,
  cover_image text,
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

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('flat', 'percent')),
  discount_value integer not null check (discount_value > 0),
  max_uses integer,
  used_count integer not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.sale_events (
  id text primary key default 'active-sale',
  is_active boolean not null default false,
  title text not null default '7-Day Launch Super Sale',
  banner_message text not null default '',
  ends_at timestamptz not null default (now() + interval '7 days'),
  event_price_bdt integer,
  updated_at timestamptz not null default now()
);

-- Interactive SQA Mastery Track (/learn)
create table if not exists public.learning_days (
  day_number integer primary key,
  title text not null,
  subtitle text not null default '',
  category text not null default 'Manual QA',
  lesson_content text not null,
  mcq_question text not null,
  mcq_options jsonb not null default '[]'::jsonb,
  mcq_correct_index integer not null default 0,
  mcq_explanation text not null,
  practical_prompt text not null,
  evaluation_rubric text not null,
  is_pro boolean not null default false,
  xp_reward integer not null default 50,
  created_at timestamptz not null default now()
);

create table if not exists public.user_learning_progress (
  user_id uuid primary key,
  email text not null,
  unlocked_day integer not null default 1,
  completed_days jsonb not null default '[]'::jsonb,
  streak_count integer not null default 0,
  total_xp integer not null default 0,
  is_pro_unlocked boolean not null default false,
  pro_order_code text,
  last_completed_date text,
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_task_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  day_number integer not null,
  mcq_selected_index integer,
  mcq_correct boolean not null default false,
  practical_answer text not null,
  passed boolean not null default false,
  score integer not null default 0,
  feedback_bn_en text not null,
  tip text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.certificates (
  code text primary key,
  full_name text not null,
  email text not null,
  tier text not null default 'Practice Lab',
  practice_percent integer not null default 80,
  issued_at timestamptz not null default now()
);

-- Safe column upgrades for existing tables
alter table public.ebooks
  add column if not exists cover_image text,
  add column if not exists storage_path text;

alter table public.free_resources
  add column if not exists category text,
  add column if not exists highlights jsonb,
  add column if not exists sort_order integer;

alter table public.coupons
  add column if not exists expires_at timestamptz;

alter table public.ebook_orders
  add column if not exists order_code text,
  add column if not exists book_slug text,
  add column if not exists coupon_code text,
  add column if not exists discount_amount integer not null default 0,
  add column if not exists download_count integer not null default 0;

create unique index if not exists idx_ebook_orders_order_code
  on public.ebook_orders (order_code)
  where order_code is not null;

create index if not exists idx_ebook_orders_email_trx
  on public.ebook_orders (email, transaction_id);

-- 2. INDEXES FOR LOAD & QUERY PERFORMANCE
create index if not exists idx_ebook_orders_status_created_at
  on public.ebook_orders (status, created_at desc);

create index if not exists idx_newsletter_subscribers_email_created_at
  on public.newsletter_subscribers (email, created_at desc);

create index if not exists idx_resource_leads_created_at
  on public.resource_leads (created_at desc);

create index if not exists idx_blog_posts_date
  on public.blog_posts (date desc);

create index if not exists idx_coupons_code_active
  on public.coupons (code, is_active);

-- 3. STRICT ROW LEVEL SECURITY (RLS)
alter table public.ebook_orders enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.resource_leads enable row level security;
alter table public.blog_posts enable row level security;
alter table public.ebooks enable row level security;
alter table public.free_resources enable row level security;
alter table public.uploaded_files enable row level security;
alter table public.coupons enable row level security;
alter table public.sale_events enable row level security;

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

create policy "Anon select only on sale_events"
  on public.sale_events for select to anon using (true);

-- Note: public.coupons has RLS enabled with NO anon policies,
-- so promo codes can ONLY be validated/modified server-side via service_role.

-- 3b. SUPABASE STORAGE BUCKET FOR 3D BOOK COVERS
insert into storage.buckets (id, name, public)
values ('book-covers', 'book-covers', true)
on conflict (id) do nothing;

create policy "Public read access on book-covers"
  on storage.objects for select to public
  using (bucket_id = 'book-covers');

-- 4. INITIAL SEED DATA (Safe idempotent inserts)
insert into public.ebooks (
  id, slug, series_label, title, subtitle, description, status, badge,
  price_bdt, original_price_bdt, price_usd, original_price_usd, pages, format,
  highlights, chapters, download_url, cover_image, sort_order
) values
(
  'book-1',
  'practical-manual-qa-api-devtools-handbook',
  'Book 01 • Core Foundation',
  'The First Bug: Manual SQA Playbook',
  'Master SQA Foundations, Requirement Analysis, Test Design, DevTools, Mobile Testing, API, SQL & Job-Ready Practice.',
  'A complete 114-page Bangla field manual for aspiring and working SQA Engineers.',
  'available',
  'Available Now',
  199,
  490,
  9.99,
  14.99,
  '114 Pages',
  'PDF (Bangla)',
  '["SQA Foundations, SDLC, STLC & the 7 testing principles", "EP, BVA, Decision Table, State Transition & Risk-Based Testing", "DevTools (Console, Network, Throttling), HTTP Codes & Mobile QA", "Job-Ready Practice, CV, Interview Q&A + Bonus API, SQL & Security"]'::jsonb,
  '[{"number":"01","title":"SQA Foundations, SDLC & STLC","topics":["QA vs QC vs Testing; Bug, Defect, Error, Failure","SDLC models, STLC & the 7 testing principles","Functional, non-functional, smoke, sanity & regression testing"]},{"number":"02","title":"Requirement Analysis & Test Design","topics":["Business rules & finding requirement gaps","EP, BVA, Decision Table & State Transition","Exploratory, risk-based & pairwise testing"]},{"number":"03","title":"Test Documentation & Bug Reporting","topics":["Test plan, scenario, test case & RTM","Severity vs Priority, bug life cycle & ready templates","Release checklist, QA report & Go/No-Go"]},{"number":"04","title":"Web, DevTools & Mobile Testing","topics":["Website testing checklist","DevTools: Console, Network, Application & throttling","HTTP status codes & mobile app checklist"]},{"number":"05","title":"Job-Ready Practice & Career","topics":["Agile/Scrum, Jira & e-commerce domain testing","Hands-on practice lab & capstone project","CV, interview Q&A & 30-60-90 day plan"]},{"number":"06","title":"Bonus: API, SQL & Security Basics","topics":["Your first API test in Postman","SELECT, WHERE, GROUP BY & JOIN","5 security ideas with an IDOR example"]}]'::jsonb,
  '/downloads/the-first-bug-manual-sqa-playbook.pdf',
  '/covers/the-first-bug-cover.png',
  1
),
(
  'book-2',
  'performance-security-testing-qa-engineers',
  'Book 02 • Scale & Hardening',
  'Performance & Security Testing for QA Engineers',
  'Break bottlenecks with JMeter & k6 load testing, and catch OWASP Top 10 flaws before attackers do.',
  'Transition from functional QA to non-functional engineering.',
  'upcoming',
  'Upcoming • Q2',
  199,
  490,
  9.99,
  null,
  '210+ Pages',
  'PDF + k6 Scripts + Security Checklist',
  '["Load, Stress & Spike Testing with Apache JMeter & Grafana k6", "Reading p95/p99 Latency, Throughput & Error Rate Bottlenecks", "OWASP Top 10 Practical Audits: Broken Auth, IDOR, XSS & SQLi", "API Rate-Limit, CORS & Security Header Verification"]'::jsonb,
  '[{"number":"01","title":"Performance Testing Foundations","topics":["SLAs, SLOs, and realistic virtual user modeling"]}]'::jsonb,
  2
),
(
  'book-3',
  'modern-test-automation-python-playwright-ai',
  'Book 03 • Automation & AI',
  'Modern Test Automation: Python, Playwright & AI QA',
  'Build resilient Page Object Model suites with Playwright, CI/CD pipelines, and AI-assisted test generation.',
  'A modern automation blueprint using Python & Playwright.',
  'upcoming',
  'Upcoming • Q3',
  199,
  490,
  9.99,
  null,
  '240+ Pages',
  'PDF + GitHub Starter Repo',
  '["Playwright with Python: Auto-waiting, Network Mocking & Visual Diffs", "Scalable Page Object Model (POM) & Fixture Architecture", "GitHub Actions CI/CD Integration with HTML & Allure Reports", "AI-Powered QA: Generating Edge-Case Data & Self-Healing Selectors"]'::jsonb,
  '[{"number":"01","title":"Playwright Architecture & Setup","topics":["Async vs Sync Python APIs","Locators that never flake"]}]'::jsonb,
  3
),
(
  'bundle',
  'complete-full-stack-sqa-bundle',
  'All-Access Series Bundle',
  'Complete Full-Stack SQA Bundle',
  'Coming Soon — Unlocks After Book 2 & 3 Release.',
  'Complete 3-book Bug to Release SQA library bundle.',
  'bundle',
  'Coming Soon',
  419,
  597,
  26.5,
  37.97,
  '630+ Total Pages',
  'All 3 E-Books + Templates + Lifetime Updates',
  '["Instant access to Book 1 (Manual QA, API & DevTools)", "Automatic delivery of Book 2 (Performance & Security)", "Automatic delivery of Book 3 (Python, Playwright & AI QA)", "Includes all Notion QA trackers, Postman & k6 starter kits"]'::jsonb,
  '[{"number":"01","title":"All 3 SQA Playbooks","topics":["Unlocks upon Book 2 & 3 release"]}]'::jsonb,
  4
)
on conflict (id) do nothing;

insert into public.coupons (code, discount_type, discount_value, max_uses, used_count, is_active)
values ('LAUNCH50', 'flat', 50, 200, 0, true)
on conflict (code) do nothing;
