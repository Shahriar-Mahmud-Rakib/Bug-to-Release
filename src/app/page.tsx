import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Bug,
  CheckCircle2,
  Code2,
  Download,
  FileCheck2,
  GraduationCap,
  Layers,
  Quote,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Terminal,
  Users,
} from "lucide-react";
import { BeforeAfterProof } from "@/components/BeforeAfterProof";
import { EbookSeriesSection } from "@/components/EbookSeriesSection";
import { FaqAccordion } from "@/components/FaqAccordion";
import { FlashSaleBanner } from "@/components/FlashSaleBanner";
import { FreeVaultForm } from "@/components/FreeVaultForm";
import { ScrollToNewsletterButton } from "@/components/ScrollToNewsletterButton";
import {
  BlogCategoryCover,
  ChecklistTabletMockup,
  HeroPipelineIllustration,
} from "@/components/VisualGraphics";
import { getAllPostsAsync } from "@/lib/blog";
import {
  getActiveFreeResourceAsync,
  getPublicEbooksAsync,
} from "@/lib/catalog";
import { getPaymentConfig, SITE_CONFIG } from "@/lib/config";
import { getSaleEventAsync } from "@/lib/sale-events";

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
      <Suspense fallback={null}>
        <DynamicFlashSaleBanner />
      </Suspense>

      {/* HERO SECTION (Deep Navy / Slate Gradient + Electric Cyan & Amber Gold Accents) */}
      <section className="relative overflow-hidden border-b border-[#1E293B] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A]">
        {/* Electric Cyan & Amber Gold decorative aura */}
        <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#06B6D4]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[#F59E0B]/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/40 bg-[#06B6D4]/15 px-4 py-1.5 font-mono text-xs font-semibold text-[#22D3EE] backdrop-blur-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#10B981]" />
                Practical SQA Playbooks &amp; Engineering Insights
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                From Finding Bugs to{" "}
                <span className="bg-gradient-to-r from-[#22D3EE] via-[#38BDF8] to-[#10B981] bg-clip-text text-transparent">
                  Confident Releases
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Practical SQA Playbooks, Chrome DevTools Forensics, Postman API
                Testing Guides, and Engineering Insights by{" "}
                <span className="font-bold text-white">Bug to Release</span>.
                Built for QA Engineers and Business Analysts who ship
                zero-surprise software.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 py-3.5 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/25 transition-all hover:-translate-y-0.5 hover:brightness-105"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore E-Books
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#free-vault"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:border-[#22D3EE] hover:bg-white/15"
                >
                  <Download className="h-4 w-4 text-[#22D3EE]" />
                  Free Mobile App Testing Checklist
                </Link>
              </div>

              {/* Quick Proof Strip */}
              <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-6 sm:max-w-lg sm:gap-4">
                <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 sm:p-3 backdrop-blur-xs transition-all hover:-translate-y-0.5">
                  <p className="font-mono text-base font-extrabold text-white sm:text-2xl">
                    {SITE_CONFIG.author.defectsIdentified}
                  </p>
                  <p className="text-[10px] font-medium text-slate-300 sm:text-[11px]">
                    Defects Identified
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 sm:p-3 backdrop-blur-xs transition-all hover:-translate-y-0.5">
                  <p className="font-mono text-base font-extrabold text-white sm:text-2xl">
                    {SITE_CONFIG.author.testCasesExecuted}
                  </p>
                  <p className="text-[10px] font-medium text-slate-300 sm:text-[11px]">
                    Test Cases Executed
                  </p>
                </div>
                <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-2.5 sm:p-3 backdrop-blur-xs transition-all hover:-translate-y-0.5">
                  <p className="font-mono text-base font-extrabold text-[#34D399] sm:text-2xl">
                    3-Book
                  </p>
                  <p className="text-[10px] font-medium text-emerald-200 sm:text-[11px]">
                    Full-Stack SQA Series
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5">
              <HeroPipelineIllustration />
            </div>
          </div>

          {/* 4 SQA Pillars Strip */}
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                  className="rounded-2xl border border-white/15 bg-white p-5 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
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

      {/* BEFORE & AFTER VISUAL PROOF */}
      <BeforeAfterProof />

      {/* FEATURED 3-BOOK SQA SERIES SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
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

      {/* WHO IS THIS FOR? — TARGET AUDIENCE CARDS */}
      <section className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
              <Users className="h-3.5 w-3.5" />
              Who Is This For?
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
              Built for Engineers Who Own Release Quality
            </h2>
            <p className="mt-3 text-sm text-[#334155] sm:text-base">
              Skip abstract theory. Every playbook focuses on the exact workflows
              you use in sprint standups, DevTools tabs, and production sign-offs.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-[#38BDF8] hover:shadow-md">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#0284C7]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-[#0F172A]">
                Aspiring &amp; Junior QA Engineers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Move beyond basic UI click-testing. Master structured test
                design, DevTools network forensics, and clear defect reports
                that developers respect.
              </p>
            </div>

            <div className="rounded-3xl border border-[#FACC15] bg-[#FEFCE8] p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FDE047] bg-white text-[#713F12]">
                <Terminal className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-[#0F172A]">
                Mid-Level Manual &amp; API Testers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Level up into Postman automated assertions, k6 load testing,
                OWASP Top 10 security checks, and Playwright CI/CD pipelines.
              </p>
            </div>

            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-[#38BDF8] hover:shadow-md">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-[#0F172A]">
                Business Analysts &amp; Tech Leads
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Turn ambiguous product specs into testable acceptance criteria,
                catch edge cases early, and standardize release sign-off across
                your squad.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FREE QA VAULT (LEAD MAGNET SECTION — Soft Yellow Highlight) */}
      <section
        id="free-vault"
        className="scroll-mt-20 border-y border-[#E2E8F0] bg-gradient-to-b from-[#F0F9FF] to-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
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
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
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

      {/* READER TESTIMONIALS */}
      <section className="border-t border-[#E2E8F0] bg-gradient-to-b from-[#F0F9FF]/60 to-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#15803D]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Trusted by QA Teams
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
              Practical Playbooks That Pay Off in Every Sprint
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-sm">
              <div>
                <Quote className="h-7 w-7 text-[#38BDF8]" />
                <p className="mt-4 text-sm leading-relaxed text-[#334155]">
                  &ldquo;The DevTools network forensics checklist alone helped me
                  isolate a silent 422 payload bug before our production
                  release. Zero fluff, straight to the steps.&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-[#E2E8F0] pt-4">
                <p className="text-sm font-bold text-[#0F172A]">
                  Senior SQA Engineer
                </p>
                <p className="font-mono text-xs text-[#64748B]">
                  FinTech SaaS Team • Dhaka
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#FACC15] bg-[#FEFCE8] p-7 shadow-sm">
              <div>
                <Quote className="h-7 w-7 text-[#CA8A04]" />
                <p className="mt-4 text-sm leading-relaxed text-[#334155]">
                  &ldquo;Our bug reports used to bounce back as &lsquo;cannot
                  reproduce&rsquo;. Adopting the Bug to Release ticket format
                  cut developer triage time in half.&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-[#FDE047] pt-4">
                <p className="text-sm font-bold text-[#0F172A]">QA Team Lead</p>
                <p className="font-mono text-xs text-[#713F12]">
                  E-Commerce Platform
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-sm">
              <div>
                <Quote className="h-7 w-7 text-[#38BDF8]" />
                <p className="mt-4 text-sm leading-relaxed text-[#334155]">
                  &ldquo;Finally an SQA resource that connects business
                  requirements with real Postman API assertions and mobile edge
                  cases.&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-[#E2E8F0] pt-4">
                <p className="text-sm font-bold text-[#0F172A]">
                  Business Analyst &amp; QA Lead
                </p>
                <p className="font-mono text-xs text-[#64748B]">
                  Enterprise Software • SaaS
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT BUG TO RELEASE SECTION */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-[#E2E8F0] bg-[#F8FAFC]"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-center gap-8 rounded-3xl border border-[#BAE6FD] bg-gradient-to-br from-white via-[#F0F9FF]/40 to-[#FEFCE8]/40 p-5 sm:p-12 shadow-md lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="h-28 w-28 overflow-hidden rounded-3xl border-2 border-[#38BDF8] bg-white p-2 shadow-md">
                <Image
                  src="/logo.png"
                  alt="Bug to Release"
                  width={112}
                  height={112}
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
                Through the <strong>Bug to Release</strong> newsletter and
                e-book series, we share practical playbooks that help QA
                engineers level up from basic click-testing to API forensics,
                performance auditing, and modern test automation.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <ScrollToNewsletterButton />
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <BookOpen className="h-4 w-4 text-[#0284C7]" />
                  Explore SQA Playbooks
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FAQ ACCORDION */}
      <FaqAccordion />

      {/* FINAL CONVERSION CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#BAE6FD] bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#0F172A] p-6 sm:p-12 shadow-xl">
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE047]/40 bg-[#FEF9C3]/15 px-3 py-1 font-mono text-xs font-semibold text-[#FEF08A]">
                <Sparkles className="h-3.5 w-3.5" />
                Ship With Confidence
              </span>
              <h2 className="text-2xl font-extrabold text-white sm:text-4xl">
                Ready to Upgrade Your SQA Workflow?
              </h2>
              <p className="text-sm leading-relaxed text-[#E0F2FE] sm:text-base">
                Start with the free Mobile App Testing Checklist (PDF) or
                reserve your spot for the complete 3-book Bug to Release SQA
                series.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/ebooks"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-6 py-3.5 text-sm font-extrabold text-[#0F172A] shadow-md transition hover:bg-[#FEF08A]"
              >
                <BookOpen className="h-4 w-4" />
                Explore E-Books
              </Link>
              <a
                href="#free-vault"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Download className="h-4 w-4" />
                Free Mobile QA Checklist
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

async function DynamicFlashSaleBanner() {
  "use cache";
  cacheLife("minutes");
  const event = await getSaleEventAsync();
  return <FlashSaleBanner event={event} />;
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
  "use cache";
  cacheLife("minutes");
  const ebooks = await getPublicEbooksAsync();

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
  "use cache";
  cacheLife("minutes");
  const resource = await getActiveFreeResourceAsync();

  return (
    <div className="rounded-3xl border border-[#FACC15] bg-gradient-to-br from-[#FEFCE8] via-white to-[#FEF9C3]/60 p-5 sm:p-12 shadow-lg shadow-amber-500/10">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 space-y-4 lg:col-span-6">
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

        <div className="min-w-0 lg:col-span-6 space-y-8">
          <ChecklistTabletMockup
            fileName={resource.fileName}
            title={resource.title}
          />
          <div className="rounded-2xl border border-[#FDE047] bg-white p-4 sm:p-6 shadow-md">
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
  "use cache";
  cacheLife("minutes");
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
            <Image
              src={post.coverImage}
              alt={post.title}
              width={640}
              height={360}
              unoptimized
              className="h-44 w-full border-b border-[#E2E8F0] object-cover"
            />
          ) : (
            <BlogCategoryCover category={post.category} />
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
