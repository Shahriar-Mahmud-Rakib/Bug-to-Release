import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FileCheck2,
  Layers,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Terminal,
} from "lucide-react";
import { LinkedInIcon } from "@/components/SocialIcons";
import { EbookSeriesSection } from "@/components/EbookSeriesSection";
import { FreeVaultForm } from "@/components/FreeVaultForm";
import { getAllPostsAsync } from "@/lib/blog";
import {
  getActiveFreeResourceAsync,
  getAllEbooksAsync,
} from "@/lib/catalog";
import { getPaymentConfig, SITE_CONFIG } from "@/lib/config";

const SQA_PILLARS = [
  {
    icon: Bug,
    title: "Test Design & Edge Cases",
    desc: "BVA, Equivalence Partitioning & Decision Tables that catch hidden logic flaws.",
    tone: "sky",
  },
  {
    icon: Terminal,
    title: "Chrome DevTools Forensics",
    desc: "Inspect failed XHR payloads, Slow 3G race conditions & storage tokens.",
    tone: "yellow",
  },
  {
    icon: Code2,
    title: "Postman API Assertions",
    desc: "Deterministic JS test scripts, token chaining & CI-ready Newman runs.",
    tone: "sky",
  },
  {
    icon: Smartphone,
    title: "Mobile & Release QA",
    desc: "Android/iOS interrupts, offline resilience & Go/No-Go sign-off gates.",
    tone: "emerald",
  },
] as const;

export default function HomePage() {
  const payment = getPaymentConfig();

  return (
    <div className="relative overflow-hidden bg-white">
      {/* HERO SECTION */}
      <section className="relative border-b border-[#E2E8F0] bg-qa-grid">
        {/* Soft Sky Blue & Yellow decorative aura */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#BAE6FD]/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[#FEF08A]/55 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-4 py-1.5 font-mono text-xs font-semibold text-[#0369A1] shadow-2xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#0284C7]" />
                Practical SQA Playbooks &amp; Engineering Insights
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl leading-[1.08]">
                From Finding Bugs to{" "}
                <span className="bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#15803D] bg-clip-text text-transparent">
                  Confident Releases
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
                Practical SQA Playbooks, Chrome DevTools Forensics, Postman API
                Testing Guides, and Engineering Insights by{" "}
                <span className="font-bold text-[#0F172A]">Bug to Release</span>
                . Built for QA Engineers and Business Analysts who ship
                zero-surprise software.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#0284C7]/25 transition hover:-translate-y-0.5 hover:from-[#0369A1] hover:to-[#0284C7]"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore E-Books
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#free-vault"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FACC15] bg-[#FEFCE8] px-6 py-3.5 text-sm font-bold text-[#713F12] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FEF9C3]"
                >
                  <Download className="h-4 w-4 text-[#15803D]" />
                  Free Mobile QA Checklist
                </Link>
              </div>

              {/* Quick Proof Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6 sm:max-w-lg">
                <div className="rounded-xl border border-[#E2E8F0] bg-white/80 p-3 shadow-2xs">
                  <p className="font-mono text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                    {SITE_CONFIG.author.defectsIdentified}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748B]">
                    Defects Identified
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white/80 p-3 shadow-2xs">
                  <p className="font-mono text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                    {SITE_CONFIG.author.testCasesExecuted}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748B]">
                    Test Cases Executed
                  </p>
                </div>
                <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7]/60 p-3 shadow-2xs">
                  <p className="font-mono text-xl font-extrabold text-[#15803D] sm:text-2xl">
                    3-Book
                  </p>
                  <p className="text-[11px] font-medium text-[#15803D]">
                    Full-Stack SQA Series
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Mockup of the 3-Book SQA Series */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#BAE6FD]/70 via-[#E0F2FE]/60 to-[#FEF9C3]/80 blur-2xl" />
                <div className="relative rounded-3xl border border-[#BAE6FD] bg-white p-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FACC15]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                      <span className="ml-1 font-mono text-xs font-bold text-[#0369A1]">
                        SQA_SERIES_V1.0
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] border border-[#86EFAC] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" />
                      Release Ready
                    </span>
                  </div>

                  {/* Stacked 3-Book Mockup Cards */}
                  <div className="mt-5 space-y-3">
                    <div className="rounded-2xl border border-[#FACC15] bg-gradient-to-r from-[#FEFCE8] to-[#FEF9C3]/70 p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold text-[#713F12]">
                          BOOK 01 • AVAILABLE NOW
                        </span>
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                          ৳199 / $9.99
                        </span>
                      </div>
                      <p className="mt-1.5 font-bold text-[#0F172A]">
                        Practical Manual QA, API &amp; DevTools Handbook
                      </p>
                      <p className="mt-1 text-xs text-[#334155]">
                        Test Design • Chrome DevTools • Postman • Bug Reports
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#BAE6FD]">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#64748B]">
                          BOOK 02 • UPCOMING (৳199)
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#0369A1]">
                          JMeter &amp; OWASP
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-[#0F172A]">
                        Performance &amp; Security Testing for QA Engineers
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#BAE6FD]">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#64748B]">
                          BOOK 03 • UPCOMING (৳199)
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#0369A1]">
                          Python &amp; Playwright
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-[#0F172A]">
                        Modern Test Automation: Python, Playwright &amp; AI QA
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 SQA Pillars Strip */}
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SQA_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const badgeClass =
                pillar.tone === "yellow"
                  ? "border-[#FACC15] bg-[#FEFCE8] text-[#713F12]"
                  : pillar.tone === "emerald"
                  ? "border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]"
                  : "border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]";
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#E2E8F0] bg-white/90 p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#38BDF8] hover:shadow-md"
                >
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${badgeClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED 3-BOOK SQA SERIES SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
              <Layers className="h-3.5 w-3.5" />
              The Bug to Release Series
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
              Featured 3-Book SQA Playbooks
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#334155] sm:text-base">
              Practical, field-tested guides designed for Bangladesh &amp;
              global QA engineers. Pay locally via bKash/Rocket or
              internationally via Gumroad.
            </p>
          </div>
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-2 text-sm font-semibold text-[#0284C7] transition hover:bg-[#E0F2FE]"
          >
            View full book details &amp; FAQs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]" />
          }
        >
          <DynamicEbooksSection
            bkashNumber={payment.bkashNumber}
            rocketNumber={payment.rocketNumber}
            gumroadBook1Url={payment.gumroadBook1Url}
            gumroadBundleUrl={payment.gumroadBundleUrl}
          />
        </Suspense>
      </section>

      {/* FREE QA VAULT (LEAD MAGNET SECTION — Soft Yellow Highlight) */}
      <section
        id="free-vault"
        className="scroll-mt-20 border-y border-[#E2E8F0] bg-gradient-to-b from-[#F0F9FF] to-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-3xl border border-[#FACC15] bg-[#FEFCE8]" />
            }
          >
            <DynamicFreeVaultCard />
          </Suspense>
        </div>
      </section>

      {/* LATEST FROM THE BLOG */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
              Engineering &amp; SQA Insights
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
              Latest from the Blog
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-2 text-sm font-semibold text-[#0284C7] transition hover:bg-[#E0F2FE]"
          >
            Browse all articles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-60 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
                />
              ))}
            </div>
          }
        >
          <LatestBlogGrid />
        </Suspense>
      </section>

      {/* ABOUT BUG TO RELEASE SECTION */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-[#E2E8F0] bg-[#F8FAFC]"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-[#BAE6FD] bg-gradient-to-br from-white via-[#F0F9FF]/40 to-[#FEFCE8]/40 p-8 sm:p-12 shadow-md lg:grid-cols-12">
            <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="h-28 w-28 overflow-hidden rounded-3xl border-2 border-[#38BDF8] bg-white p-2 shadow-md">
                <img
                  src="/logo.png"
                  alt="Bug to Release"
                  className="h-full w-full object-contain rounded-2xl"
                />
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[#0F172A]">
                {SITE_CONFIG.author.name}
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#0284C7]">
                {SITE_CONFIG.author.role}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-1 font-mono text-xs font-semibold text-[#15803D]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  5,000+ Defects
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-1 font-mono text-xs font-semibold text-[#0369A1]">
                  1,200+ Test Cases
                </span>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                About Bug to Release
              </span>
              <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                Bridging Business Analysis &amp; Real-World Software Quality
              </h2>
              <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
                <strong>Bug to Release</strong> is dedicated to turning
                ambiguous requirements into resilient, bug-free software
                releases. Built on real-world experience identifying{" "}
                <strong>5,000+ defects</strong> and executing{" "}
                <strong>1,200+ test cases</strong> across web, API, and
                enterprise systems.
              </p>
              <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
                Through the <strong>Bug to Release</strong> LinkedIn newsletter
                and e-book series, we share practical playbooks that help QA
                engineers level up from basic click-testing to API forensics,
                performance auditing, and modern test automation.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={SITE_CONFIG.author.linkedinNewsletterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#0369A1] hover:to-[#0284C7]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  Follow LinkedIn Newsletter
                </a>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  Visit Main QA Portfolio
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

async function DynamicEbooksSection({
  bkashNumber,
  rocketNumber,
  gumroadBook1Url,
  gumroadBundleUrl,
}: {
  bkashNumber: string;
  rocketNumber: string;
  gumroadBook1Url: string;
  gumroadBundleUrl: string;
}) {
  await connection();
  const ebooks = await getAllEbooksAsync();

  return (
    <EbookSeriesSection
      ebooks={ebooks}
      bkashNumber={bkashNumber}
      rocketNumber={rocketNumber}
      gumroadBook1Url={gumroadBook1Url}
      gumroadBundleUrl={gumroadBundleUrl}
      compact
    />
  );
}

async function DynamicFreeVaultCard() {
  await connection();
  const resource = await getActiveFreeResourceAsync();

  return (
    <div className="rounded-3xl border border-[#FACC15] bg-gradient-to-br from-[#FEFCE8] via-white to-[#FEF9C3]/60 p-8 sm:p-12 shadow-lg shadow-amber-500/10">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Free QA Vault
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold text-[#0369A1]">
              {resource.fileName}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            {resource.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
            {resource.subtitle}
          </p>

          {/* Mini visual preview strip */}
          <div className="grid gap-2 rounded-2xl border border-[#FDE047] bg-white/90 p-4 text-xs font-medium text-[#0F172A] sm:grid-cols-2">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              Android &amp; iOS Edge Cases
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              Offline &amp; Network Switching
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
              Call / Notification Interrupts
            </span>
            <span className="inline-flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
              Play Store &amp; App Store Sign-Off
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#FDE047] bg-white p-6 shadow-md">
            <FreeVaultForm
              resourceTitle={resource.title}
              downloadPath={resource.downloadUrl}
              fileName={resource.fileName}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

async function LatestBlogGrid() {
  await connection();
  const latestPosts = (await getAllPostsAsync()).slice(0, 3);

  return (
    <div className="grid gap-7 md:grid-cols-3">
      {latestPosts.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#38BDF8] hover:shadow-lg"
        >
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-44 w-full border-b border-[#E2E8F0] object-cover"
            />
          ) : (
            <div className="flex h-2 w-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#FACC15]" />
          )}
          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0369A1]">
                {post.category}
              </span>
              <span className="font-mono text-xs text-[#64748B]">
                {post.readingTime}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#0F172A] transition group-hover:text-[#0284C7] leading-snug">
              {post.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#334155]">
              {post.description}
            </p>
            <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
              <span>{post.date}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7] group-hover:text-[#0369A1]">
                Read article
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
