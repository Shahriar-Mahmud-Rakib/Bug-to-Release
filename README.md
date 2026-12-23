# `< Bug to Release />`

**From Finding Bugs to Confident Releases — Practical SQA Playbooks, Guides & Engineering Insights.**

Personal brand, SQA blog, lead-magnet vault, and e-book store for **Md. Rakibul Islam (Shahriar Mahmud)**, Software Quality Assurance Engineer & Business Analyst.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS)
- **Icons:** Lucide React
- **Blog Engine:** Local MDX (`content/blog/*.mdx`) with `gray-matter`, `next-mdx-remote/rsc`, `reading-time`, `rehype-slug`, and `rehype-pretty-code` (`shiki`)
- **Backend & Storage:** Next.js API Routes + Supabase PostgreSQL (`supabase/schema.sql`) with automatic local JSON fallback (`data/*.json`)
- **Admin Dashboard:** Password-protected `/admin` route (`ADMIN_PASSWORD`)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and update your values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   ADMIN_PASSWORD=bugtorelease-admin
   BKASH_NUMBER=8801772173075
   ROCKET_NUMBER=8801772173075
   GUMROAD_BOOK1_URL=https://gumroad.com/l/practical-manual-qa-handbook
   GUMROAD_BUNDLE_URL=https://gumroad.com/l/complete-fullstack-sqa-bundle
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Admin Login (`/admin`)

1. Open [http://localhost:3000/admin](http://localhost:3000/admin) (or click **Admin** in the top navbar).
2. Enter the password configured in `ADMIN_PASSWORD` inside `.env.local` (default: `bugtorelease-admin`).
3. From the dashboard you can:
   - **E-Book Orders:** Verify bKash/Rocket Transaction IDs and click **Verify & Send Link**.
   - **Subscribers & Leads:** View newsletter signups and Free QA Vault / waitlist leads, and click **Export CSV**.

## Publishing New Blog Posts

Add a `.mdx` file to `content/blog/<slug>.mdx` with frontmatter:

```yaml
---
title: "Your Article Title"
description: "Short SEO summary"
date: "2026-12-23"
category: "Manual QA" # Manual QA | API Testing | Automation | Security | Career
tags: ["Chrome DevTools", "SQA"]
author: "Md. Rakibul Islam (Shahriar Mahmud)"
---
```

## Connecting Supabase (Production)

1. Create a Supabase project and run the SQL in `supabase/schema.sql`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` (or Vercel Environment Variables).
