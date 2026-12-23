import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Layers,
  ShieldAlert,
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

export default function HomePage() {
  const payment = getPaymentConfig();

  return (
    <div className="relative overflow-hidden bg-white">
      {/* HERO SECTION */}
      <section className="relative border-b border-[#E2E8F0] bg-qa-grid">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#E0F2FE]/60 via-white/80 to-[#FEF9C3]/50" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#0369A1]">
                <Terminal className="h-3.5 w-3.5" />
                Practical SQA Playbooks &amp; Engineering Insights
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl leading-[1.1]">
                From Finding Bugs to{" "}
                <span className="text-[#0284C7]">Confident Releases</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
                Practical SQA Playbooks, Chrome DevTools Forensics, Postman API
                Testing Guides, and Engineering Insights by{" "}
                <span className="font-semibold text-[#0F172A]">
                  Bug to Release
                </span>
                . Built for QA Engineers and Business Analysts who ship
                zero-surprise software.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore E-Books
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#free-vault"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] shadow-sm transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <Download className="h-4 w-4 text-[#15803D]" />
                  Free Mobile QA Checklist
                </Link>
              </div>

              {/* Quick Proof Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6 sm:max-w-lg">
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0F172A]">
                    {SITE_CONFIG.author.defectsIdentified}
                  </p>
                  <p className="text-xs text-[#64748B]">Defects Identified</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0F172A]">
                    {SITE_CONFIG.author.testCasesExecuted}
                  </p>
                  <p className="text-xs text-[#64748B]">Test Cases Executed</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#15803D]">
                    3-Book
                  </p>
                  <p className="text-xs text-[#64748B]">Full-Stack SQA Series</p>
                </div>
              </div>
            </div>

            {/* Right Visual Mockup of the 3-Book SQA Series */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#BAE6FD]/60 via-[#E0F2FE]/50 to-[#FEF9C3]/70 blur-2xl" />
                <div className="relative rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-md">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                    <span className="font-mono text-xs font-semibold text-[#0369A1]">
                      SQA_SERIES_V1.0
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] border border-[#86EFAC] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" />
                      Release Ready
                    </span>
                  </div>

                  {/* Stacked 3-Book Mockup Cards */}
                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl border border-[#FACC15] bg-[#FEFCE8] p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold text-[#713F12]">
                          BOOK 01 • AVAILABLE NOW
                        </span>
                        <span className="rounded bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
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

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#64748B]">
                          BOOK 02 • UPCOMING (৳199)
                        </span>
                        <span className="font-mono text-[10px] font-medium text-[#0369A1]">
                          JMeter &amp; OWASP
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-[#0F172A]">
                        Performance &amp; Security Testing for QA Engineers
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#64748B]">
                          BOOK 03 • UPCOMING (৳199)
                        </span>
                        <span className="font-mono text-[10px] font-medium text-[#0369A1]">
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
        </div>
      </section>

      {/* FEATURED 3-BOOK SQA SERIES SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
              <Layers className="h-3.5 w-3.5" />
              The Bug to Release Series
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#0F172A] sm:text-4xl">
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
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
        className="scroll-mt-20 border-y border-[#E2E8F0] bg-[#F0F9FF]"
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
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
              Engineering &amp; SQA Insights
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#0F172A] sm:text-4xl">
              Latest from the Blog
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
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
          <div className="grid items-center gap-10 rounded-3xl border border-[#E2E8F0] bg-white p-8 sm:p-12 shadow-sm lg:grid-cols-12">
            <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-2 shadow-sm">
                <img
                  src="/logo.png"
                  alt="Bug to Release"
                  className="h-full w-full object-contain rounded-xl"
                />
              </div>
              <h3 className="mt-5 text-xl font-bold text-[#0F172A]">
                {SITE_CONFIG.author.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#0284C7]">
                {SITE_CONFIG.author.role}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-1 font-mono text-xs font-medium text-[#15803D]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  5,000+ Defects
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-1 font-mono text-xs font-medium text-[#0369A1]">
                  1,200+ Test Cases
                </span>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                About Bug to Release
              </span>
              <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  Follow LinkedIn Newsletter
                </a>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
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
    <div className="rounded-3xl border border-[#FACC15] bg-[#FEFCE8] p-8 sm:p-12 shadow-sm">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Free QA Vault
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-medium text-[#0369A1]">
              {resource.fileName}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
            {resource.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
            {resource.subtitle}
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-[#713F12]">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-[#0284C7]" />
              Android &amp; iOS Edge Cases
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-[#15803D]" />
              Offline, Interrupts &amp; Store Readiness
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#FDE047] bg-white p-6 shadow-sm">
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
    <div className="grid gap-6 md:grid-cols-3">
      {latestPosts.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition hover:border-[#38BDF8] hover:-translate-y-0.5"
        >
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-40 w-full border-b border-[#E2E8F0] object-cover"
            />
          )}
          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0369A1]">
                {post.category}
              </span>
              <span className="font-mono text-xs text-[#64748B]">
                {post.readingTime}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0F172A] transition group-hover:text-[#0284C7] leading-snug">
              {post.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#334155]">
              {post.description}
            </p>
            <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
              <span>{post.date}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7] group-hover:text-[#0369A1]">
                Read article
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
