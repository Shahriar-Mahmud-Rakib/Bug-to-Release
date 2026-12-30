"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  Bot,
  Bug,
  CheckCircle2,
  Code2,
  Database,
  FlaskConical,
  GitBranch,
  Send,
  Sparkles,
  Terminal,
} from "lucide-react";
import { PracticeProgressBar } from "@/components/PracticeProgressBar";
import { LearnTrackClient } from "@/components/LearnTrackClient";
import type { LearningDay } from "@/lib/learn-seed";

const MODULES = [
  {
    href: "/practice/shopkori",
    badge: "0 AI Tokens • Sandbox",
    badgeTone: "border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]",
    title: "ShopKori Bug-Hunt Sandbox",
    desc: "Practice real manual QA & Chrome DevTools debugging on a mini e-commerce app with 8 deliberate bugs (off-by-one, coupon cap, negative qty, console error & failed API).",
    highlights: [
      "REQ-01 Login lockout & REQ-04 Cart limits",
      "REQ-05 Coupon SAVE10 & REQ-06 Delivery rules",
      "Interactive 0/8 Bug Hunter Checklist with hints",
    ],
    cta: "Launch ShopKori Sandbox",
    icon: Bug,
    accent: "from-[#0F172A] to-[#1E293B] text-white",
  },
  {
    href: "/practice/drills",
    badge: "0 AI Tokens • Instant",
    badgeTone: "border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]",
    title: "EP / BVA & HTTP Status Drills",
    desc: "Test your knowledge of Equivalence Partitioning, Boundary Value Analysis, and 10 essential HTTP status codes with instant explanations + 1-click CSV templates.",
    highlights: [
      "Interactive BVA & EP boundary validator",
      "HTTP 200, 201, 400, 401, 403, 404, 409, 422, 429, 500",
      "Copy & CSV Export: Test Case, Bug Report & RTM",
    ],
    cta: "Start Instant Drills",
    icon: Code2,
    accent: "from-[#0284C7] to-[#0EA5E9] text-white",
  },
  {
    href: "/practice/ai-mentor",
    badge: "Free-Tier AI • 2–10/Day",
    badgeTone: "border-[#FACC15] bg-[#FEFCE8] text-[#713F12]",
    title: "AI QA Grader & Book Tutor",
    desc: "Paste your Bug Report or Test Cases in Bangla or English for a 0–10 SQA rubric grade, or ask the Book 01 SQA Tutor anything using ShopKori examples.",
    highlights: [
      "Grades Title, Steps, Expected/Actual & BVA coverage",
      "Clear Bangla explanations with English SQA terms",
      "2 free checks/day (10/day for verified book buyers)",
    ],
    cta: "Open AI QA Mentor",
    icon: Bot,
    accent: "from-[#F59E0B] to-[#FBBF24] text-[#0F172A]",
  },
  {
    href: "/practice/api-sandbox",
    badge: "0 AI Tokens • Postman Style",
    badgeTone: "border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]",
    title: "ShopKori Live API Playground",
    desc: "Test GET /api/products, POST /api/login (JWT), POST /api/cart (BVA 422), Coupons & IDOR 403 in a Postman-style tester.",
    highlights: [
      "Method, Endpoint, Bearer Token & JSON Body",
      "Real HTTP status codes + latency (ms)",
      "6-step API Challenge Checklist",
    ],
    cta: "Launch API Playground",
    icon: Send,
    accent: "from-[#0369A1] to-[#06B6D4] text-white",
  },
  {
    href: "/practice/sql-lab",
    badge: "0 AI Tokens • SQLite WASM",
    badgeTone: "border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]",
    title: "In-Browser SQLite QA Lab",
    desc: "Run real SQL queries (SELECT, JOIN, LEFT JOIN, GROUP BY HAVING) against the pre-seeded ShopKori database inside your browser.",
    highlights: [
      "Pre-seeded users & orders tables",
      "6 graded SQL challenges (Ch. 26)",
      "Automatic result verification + Reset DB",
    ],
    cta: "Open SQLite Lab",
    icon: Database,
    accent: "from-[#0F766E] to-[#10B981] text-white",
  },
  {
    href: "/practice/certificate",
    badge: "Shareable Proof",
    badgeTone: "border-[#FACC15] bg-[#FEFCE8] text-[#713F12]",
    title: "QA Practice Certificate",
    desc: "Reach 80% lab completion to generate your printable certificate with a verification code.",
    highlights: [
      "Deterministic verification ID (BTR-QA-XXXX)",
      "Print / Save as crisp PDF",
      "1-click Share on LinkedIn",
    ],
    cta: "View Certificate",
    icon: Award,
    accent: "from-[#0F172A] to-[#0284C7] text-white",
  },
];

export function PracticeHubClient({
  initialDays,
}: {
  initialDays: LearningDay[];
}) {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "track" ? "track" : "lab";
  const [activeTab, setActiveTab] = useState<"lab" | "track">(initialTab);

  useEffect(() => {
    const paramTab = searchParams.get("tab");
    if (paramTab === "track") {
      setActiveTab("track");
    } else if (paramTab === "lab") {
      setActiveTab("lab");
    }
  }, [searchParams]);

  const handleSelectTab = (tab: "lab" | "track") => {
    setActiveTab(tab);
    const nextUrl = tab === "track" ? "/practice?tab=track" : "/practice?tab=lab";
    window.history.replaceState(null, "", nextUrl);
  };

  return (
    <div
      className={
        activeTab === "track"
          ? "bg-[#F8FAFC]"
          : "bg-gradient-to-b from-[#0F172A] via-[#0F172A] to-white"
      }
    >
      {/* Top Dark Header + 2-Button Sub-Menu Switcher */}
      <div className="bg-gradient-to-b from-[#0F172A] to-[#1E293B] pt-5 pb-3 sm:pt-6 sm:pb-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Practice Lab Mode Switcher"
              className="inline-flex w-full max-w-xl flex-row gap-1 rounded-2xl border border-white/15 bg-white/10 p-1 backdrop-blur-md sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "lab"}
                onClick={() => handleSelectTab("lab")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold transition-all whitespace-nowrap sm:flex-none sm:gap-2 sm:px-4 sm:text-sm ${
                  activeTab === "lab"
                    ? "bg-white text-[#0F172A] shadow-lg ring-2 ring-[#22D3EE]/50"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>🧪</span>
                <span>Free Practice Lab</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "track"}
                onClick={() => handleSelectTab("track")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-extrabold transition-all whitespace-nowrap sm:flex-none sm:gap-2 sm:px-4 sm:text-sm ${
                  activeTab === "track"
                    ? "bg-gradient-to-r from-[#22D3EE] to-[#38BDF8] text-[#0F172A] shadow-lg ring-2 ring-white/40"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>🎯</span>
                <span>30-Day Mastery Track</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeTab === "track" ? (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <LearnTrackClient initialDays={initialDays} />
        </div>
      ) : (
        <>
          {/* Hero Banner + Sandboxes */}
          <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            <div className="max-w-5xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/40 bg-[#06B6D4]/15 px-3 py-0.5 font-mono text-[11px] font-semibold text-[#22D3EE]">
                <FlaskConical className="h-3 w-3" />
                100% Free Interactive SQA Lab
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:whitespace-nowrap">
                Practice Real Software QA —{" "}
                <span className="text-[#22D3EE]">Zero Theory Fluff</span>
              </h1>
              <p className="max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                Built alongside{" "}
                <strong className="text-white">
                  The First Bug: Manual SQA Playbook
                </strong>
                . Hunt deliberate bugs in ShopKori, sharpen your BVA &amp; HTTP
                status skills, test APIs, run SQL queries, and earn your
                certificate.
              </p>
            </div>

            {/* Master Progress Bar */}
            <div className="mt-5">
              <PracticeProgressBar />
            </div>

            {/* 6 Module Cards */}
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.href}
                    className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xl transition-all hover:-translate-y-1"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${mod.badgeTone}`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {mod.badge}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0284C7]">
                          <Icon className="h-5 w-5" />
                        </span>
                      </div>

                      <h2 className="mt-4 text-xl font-extrabold text-[#0F172A]">
                        {mod.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                        {mod.desc}
                      </p>

                      <ul className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4">
                        {mod.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs font-medium text-[#334155]"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={mod.href}
                      className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${mod.accent} px-4 py-3 text-sm font-extrabold shadow-md transition hover:brightness-105`}
                    >
                      {mod.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Book 03: Automation Track */}
          <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-bold text-[#0369A1]">
                  Book 03 • Release on Autopilot
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-[#0F172A]">
                  Book 03: Automation Track
                </h2>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-md transition-all hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0369A1]">
                      <Sparkles className="h-3 w-3" />
                      0 AI Tokens • Pyodide WASM
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0284C7]">
                      <Code2 className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-[#0F172A]">
                    In-Browser Python SQA Lab
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                    Lazy-loaded Python 3 runner in WebAssembly with 5 SQA
                    exercises: email &amp; BD phone regex, SAVE10 logic, JSON
                    parsing, and pytest-style BVA assertions.
                  </p>
                </div>
                <Link
                  href="/practice/python-lab"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#1E293B] px-4 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-110"
                >
                  Open Python SQA Lab
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-md transition-all hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                      <Sparkles className="h-3 w-3" />
                      0 AI Tokens • GitHub Actions CI
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#15803D]">
                      <GitBranch className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-[#0F172A]">
                    GitHub Actions Playwright Verifier
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                    Write Playwright E2E tests for ShopKori, push to your public
                    GitHub repo, and verify your green CI run to earn the GitHub
                    Automation Verified badge.
                  </p>
                </div>
                <Link
                  href="/practice/automation-repo"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#06B6D4] px-4 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-105"
                >
                  Verify Playwright Repo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Quick ShopKori Spec Reference Strip */}
          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-[#BAE6FD] bg-[#F0F9FF] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0369A1]">
                <Terminal className="h-4 w-4" />
                ShopKori Reference Requirements (Used in Sandbox &amp; AI
                Grader)
              </div>
              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
                  <p className="font-mono font-bold text-[#0284C7]">
                    REQ-01 • Login
                  </p>
                  <p className="mt-1 text-[#334155]">
                    Account locks for 15 mins after <strong>3 failed</strong>{" "}
                    login attempts.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
                  <p className="font-mono font-bold text-[#0284C7]">
                    REQ-04 • Cart
                  </p>
                  <p className="mt-1 text-[#334155]">
                    Item quantity must stay strictly between{" "}
                    <strong>1 and 10</strong>.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
                  <p className="font-mono font-bold text-[#0284C7]">
                    REQ-05 • Coupon
                  </p>
                  <p className="mt-1 text-[#334155]">
                    Code <code className="font-mono font-bold">SAVE10</code>{" "}
                    gives 10% off (max <strong>৳200</strong>) on orders{" "}
                    <strong>৳1000+</strong>.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
                  <p className="font-mono font-bold text-[#0284C7]">
                    REQ-06 • Delivery
                  </p>
                  <p className="mt-1 text-[#334155]">
                    ৳60 Dhaka / ৳120 Outside; <strong>Free</strong> on orders{" "}
                    <strong>৳2000+</strong>.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

