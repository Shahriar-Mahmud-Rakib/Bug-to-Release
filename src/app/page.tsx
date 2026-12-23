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
  Users,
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
    <div className="relative overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative border-b border-[#1F2937] bg-qa-grid">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#7C3AED]/10 via-transparent to-[#0B0F19]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-1.5 font-mono text-xs font-medium text-[#10B981]">
                <Users className="h-3.5 w-3.5" />
                Trusted by {SITE_CONFIG.author.newsletterSubscribers} LinkedIn
                Newsletter Subscribers
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
                From Finding Bugs to{" "}
                <span className="bg-gradient-to-r from-[#A78BFA] via-[#818CF8] to-[#10B981] bg-clip-text text-transparent">
                  Confident Releases
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-gray-300 sm:text-lg">
                Practical SQA Playbooks, Chrome DevTools Forensics, Postman API
                Testing Guides, and Engineering Insights by{" "}
                <span className="font-semibold text-white">
                  {SITE_CONFIG.author.name}
                </span>
                . Built for QA Engineers and Business Analysts who ship
                zero-surprise software.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/ebooks"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#7C3AED]/25 transition hover:brightness-110"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore E-Books
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#free-vault"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1F2937] bg-[#111827] px-6 py-3.5 text-sm font-semibold text-gray-200 transition hover:border-[#6366F1] hover:text-white"
                >
                  <Download className="h-4 w-4 text-[#10B981]" />
                  Download Free QA Checklist
                </Link>
              </div>

              {/* Quick Proof Strip */}
              <div className="grid grid-cols-3 gap-4 border-t border-[#1F2937] pt-6 sm:max-w-lg">
                <div>
                  <p className="font-mono text-2xl font-bold text-white">
                    {SITE_CONFIG.author.defectsIdentified}
                  </p>
                  <p className="text-xs text-gray-400">Defects Identified</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-white">
                    {SITE_CONFIG.author.testCasesExecuted}
                  </p>
                  <p className="text-xs text-gray-400">Test Cases Executed</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#10B981]">
                    3-Book
                  </p>
                  <p className="text-xs text-gray-400">Full-Stack SQA Series</p>
                </div>
              </div>
            </div>

            {/* Right Visual Mockup of the 3-Book SQA Series */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#7C3AED]/25 via-[#6366F1]/15 to-[#10B981]/20 blur-2xl" />
                <div className="relative rounded-2xl border border-[#1F2937] bg-[#111827]/95 p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#1F2937] pb-4">
                    <span className="font-mono text-xs text-[#818CF8]">
                      SQA_SERIES_V1.0
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#10B981]">
                      <CheckCircle2 className="h-3 w-3" />
                      Release Ready
                    </span>
                  </div>

                  {/* Stacked 3-Book Mockup Cards */}
                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl border border-[#6366F1]/50 bg-gradient-to-r from-[#1E1B4B]/70 to-[#111827] p-4 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[#A78BFA]">
                          BOOK 01 • AVAILABLE NOW
                        </span>
                        <span className="rounded bg-[#10B981]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#10B981]">
                          ৳490 / $9.99
                        </span>
                      </div>
                      <p className="mt-1.5 font-bold text-white">
                        Practical Manual QA, API & DevTools Handbook
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Test Design • Chrome DevTools • Postman • Bug Reports
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19]/90 p-4 opacity-90">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-gray-400">
                          BOOK 02 • UPCOMING
                        </span>
                        <span className="font-mono text-[10px] text-[#818CF8]">
                          JMeter & OWASP
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-gray-200">
                        Performance & Security Testing for QA Engineers
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19]/90 p-4 opacity-80">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-gray-400">
                          BOOK 03 • UPCOMING
                        </span>
                        <span className="font-mono text-[10px] text-[#818CF8]">
                          Python & Playwright
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-gray-200">
                        Modern Test Automation: Python, Playwright & AI QA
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
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#818CF8]">
              <Layers className="h-3.5 w-3.5" />
              The Bug to Release Series
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Featured 3-Book SQA Playbooks
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-gray-400 sm:text-base">
              Practical, field-tested guides designed for Bangladesh & global QA
              engineers. Pay locally via bKash/Rocket or internationally via
              Gumroad.
            </p>
          </div>
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#818CF8] transition hover:text-[#A78BFA]"
          >
            View full book details & FAQs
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
        className="scroll-mt-20 border-y border-[#1F2937] bg-[#0D121F]"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#6366F1]/30 bg-gradient-to-br from-[#111827] via-[#111827] to-[#1E1B4B]/40 p-8 sm:p-12 shadow-2xl">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 font-mono text-xs font-semibold text-[#10B981]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Free QA Vault
                </span>
                <h2 className="text-2xl font-bold text-white sm:text-3xl">
                  {SITE_CONFIG.leadMagnet.title}
                </h2>
                <p className="text-sm leading-relaxed text-gray-300 sm:text-base">
                  {SITE_CONFIG.leadMagnet.subtitle}
                </p>
                <div className="flex flex-wrap gap-4 pt-2 text-xs text-gray-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="h-4 w-4 text-[#818CF8]" />
                    Network & Console Forensics
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileCheck2 className="h-4 w-4 text-[#10B981]" />
                    Go / No-Go Sign-Off Matrix
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-[#1F2937] bg-[#0B0F19]/80 p-6">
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
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#818CF8]">
              Engineering & SQA Insights
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Latest from the Blog
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#818CF8] transition hover:text-[#A78BFA]"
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
              className="group flex flex-col rounded-2xl border border-[#1F2937] bg-[#111827] p-6 transition hover:border-[#6366F1]/60 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#A78BFA]">
                  {post.category}
                </span>
                <span className="font-mono text-xs text-gray-500">
                  {post.readingTime}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-white transition group-hover:text-[#A78BFA] leading-snug">
                {post.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-400">
                {post.description}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-[#1F2937] pt-4 text-xs text-gray-400">
                <span>{post.date}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#818CF8] group-hover:text-white">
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
        className="scroll-mt-20 border-t border-[#1F2937] bg-[#0D121F]"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-[#1F2937] bg-[#111827] p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="h-28 w-28 overflow-hidden rounded-2xl border-2 border-[#6366F1]/50 bg-[#0B0F19] p-2 shadow-xl">
                <img
                  src="/logo.png"
                  alt="Md. Rakibul Islam - Bug to Release"
                  className="h-full w-full object-contain rounded-xl"
                />
              </div>
              <h3 className="mt-5 text-xl font-bold text-white">
                {SITE_CONFIG.author.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#818CF8]">
                {SITE_CONFIG.author.role}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
                <span className="inline-flex items-center gap-1 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-xs text-[#10B981]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  5,000+ Defects
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-1 font-mono text-xs text-[#A78BFA]">
                  1,200+ Test Cases
                </span>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                About the Author
              </span>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Bridging Business Analysis & Real-World Software Quality
              </h2>
              <p className="text-sm leading-relaxed text-gray-300 sm:text-base">
                I&apos;m <strong>Md. Rakibul Islam (Shahriar Mahmud)</strong>, a
                Software Quality Assurance Engineer &amp; Business Analyst
                passionate about turning ambiguous requirements into resilient,
                bug-free software releases. Over my career, I&apos;ve
                identified <strong>5,000+ defects</strong> and executed{" "}
                <strong>1,200+ test cases</strong> across web, API, and
                enterprise systems.
              </p>
              <p className="text-sm leading-relaxed text-gray-400 sm:text-base">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  Follow LinkedIn Newsletter
                </a>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1F2937] bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-gray-200 transition hover:border-[#6366F1] hover:text-white"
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
