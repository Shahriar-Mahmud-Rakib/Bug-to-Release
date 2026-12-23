import Link from "next/link";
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
import { getAllPosts } from "@/lib/blog";
import { getPaymentConfig, SITE_CONFIG } from "@/lib/config";

export default function HomePage() {
  const payment = getPaymentConfig();
  const latestPosts = getAllPosts().slice(0, 3);

  return (
    <div className="relative overflow-hidden bg-white">
      {/* HERO SECTION */}
      <section className="relative border-b border-slate-200 bg-qa-grid">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-indigo-50/70 via-white/40 to-white" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 font-mono text-xs font-medium text-[#4F46E5]">
                <Terminal className="h-3.5 w-3.5" />
                Practical SQA Playbooks &amp; Engineering Insights
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
                From Finding Bugs to{" "}
                <span className="bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#059669] bg-clip-text text-transparent">
                  Confident Releases
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Practical SQA Playbooks, Chrome DevTools Forensics, Postman API
                Testing Guides, and Engineering Insights by{" "}
                <span className="font-semibold text-slate-900">
                  {SITE_CONFIG.author.name}
                </span>
                . Built for QA Engineers and Business Analysts who ship
                zero-surprise software.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore E-Books
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#free-vault"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-[#4F46E5] hover:text-[#4F46E5]"
                >
                  <Download className="h-4 w-4 text-[#059669]" />
                  Download Free QA Checklist
                </Link>
              </div>

              {/* Quick Proof Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 sm:max-w-lg">
                <div>
                  <p className="font-mono text-2xl font-bold text-slate-900">
                    {SITE_CONFIG.author.defectsIdentified}
                  </p>
                  <p className="text-xs text-slate-500">Defects Identified</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-slate-900">
                    {SITE_CONFIG.author.testCasesExecuted}
                  </p>
                  <p className="text-xs text-slate-500">Test Cases Executed</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#059669]">
                    3-Book
                  </p>
                  <p className="text-xs text-slate-500">Full-Stack SQA Series</p>
                </div>
              </div>
            </div>

            {/* Right Visual Mockup of the 3-Book SQA Series */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-violet-200/50 via-indigo-200/40 to-emerald-200/40 blur-2xl" />
                <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <span className="font-mono text-xs font-semibold text-[#4F46E5]">
                      SQA_SERIES_V1.0
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Release Ready
                    </span>
                  </div>

                  {/* Stacked 3-Book Mockup Cards */}
                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50/90 to-violet-50/70 p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold text-[#6D28D9]">
                          BOOK 01 • AVAILABLE NOW
                        </span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                          ৳199 / $9.99
                        </span>
                      </div>
                      <p className="mt-1.5 font-bold text-slate-900">
                        Practical Manual QA, API &amp; DevTools Handbook
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Test Design • Chrome DevTools • Postman • Bug Reports
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-slate-500">
                          BOOK 02 • UPCOMING (৳199)
                        </span>
                        <span className="font-mono text-[10px] font-medium text-[#4F46E5]">
                          JMeter &amp; OWASP
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-800">
                        Performance &amp; Security Testing for QA Engineers
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-slate-500">
                          BOOK 03 • UPCOMING (৳199)
                        </span>
                        <span className="font-mono text-[10px] font-medium text-[#4F46E5]">
                          Python &amp; Playwright
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-800">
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
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              <Layers className="h-3.5 w-3.5" />
              The Bug to Release Series
            </span>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Featured 3-Book SQA Playbooks
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Practical, field-tested guides designed for Bangladesh &amp;
              global QA engineers. Pay locally via bKash/Rocket or
              internationally via Gumroad.
            </p>
          </div>
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] transition hover:text-[#7C3AED]"
          >
            View full book details &amp; FAQs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <EbookSeriesSection
          bkashNumber={payment.bkashNumber}
          rocketNumber={payment.rocketNumber}
          gumroadBook1Url={payment.gumroadBook1Url}
          gumroadBundleUrl={payment.gumroadBundleUrl}
          compact
        />
      </section>

      {/* FREE QA VAULT (LEAD MAGNET SECTION) */}
      <section
        id="free-vault"
        className="scroll-mt-20 border-y border-slate-200 bg-slate-50"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 p-8 sm:p-12 shadow-xl">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Free QA Vault
                </span>
                <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {SITE_CONFIG.leadMagnet.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  {SITE_CONFIG.leadMagnet.subtitle}
                </p>
                <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="h-4 w-4 text-[#4F46E5]" />
                    Network &amp; Console Forensics
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileCheck2 className="h-4 w-4 text-[#059669]" />
                    Go / No-Go Sign-Off Matrix
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <FreeVaultForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST FROM THE BLOG */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Engineering &amp; SQA Insights
            </span>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Latest from the Blog
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] transition hover:text-[#7C3AED]"
          >
            Browse all articles
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {latestPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-[#4F46E5]/50 hover:shadow-md hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#4F46E5]">
                  {post.category}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  {post.readingTime}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 transition group-hover:text-[#4F46E5] leading-snug">
                {post.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {post.description}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>{post.date}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#4F46E5] group-hover:text-[#7C3AED]">
                  Read article
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ABOUT THE AUTHOR & BRANDING SECTION */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-slate-200 bg-slate-50"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-lg lg:grid-cols-12">
            <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-indigo-200 bg-slate-50 p-2 shadow-md">
                <img
                  src="/logo.png"
                  alt="Md. Rakibul Islam - Bug to Release"
                  className="h-full w-full object-contain rounded-xl"
                />
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {SITE_CONFIG.author.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#4F46E5]">
                {SITE_CONFIG.author.role}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs text-emerald-700">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  5,000+ Defects
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-xs text-[#4F46E5]">
                  1,200+ Test Cases
                </span>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
                About the Author
              </span>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Bridging Business Analysis &amp; Real-World Software Quality
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                I&apos;m <strong>Md. Rakibul Islam (Shahriar Mahmud)</strong>, a
                Software Quality Assurance Engineer &amp; Business Analyst
                passionate about turning ambiguous requirements into resilient,
                bug-free software releases. Over my career, I&apos;ve
                identified <strong>5,000+ defects</strong> and executed{" "}
                <strong>1,200+ test cases</strong> across web, API, and
                enterprise systems.
              </p>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Through the <strong>Bug to Release</strong> LinkedIn newsletter
                and e-book series, I share practical playbooks that help QA
                engineers level up from basic click-testing to API forensics,
                performance auditing, and modern test automation.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={SITE_CONFIG.author.linkedinNewsletterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-110"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  Follow LinkedIn Newsletter
                </a>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#4F46E5] hover:text-[#4F46E5]"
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
