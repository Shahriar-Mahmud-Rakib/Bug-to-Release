import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Bug,
  CheckCircle2,
  Code2,
  FlaskConical,
  Sparkles,
  Terminal,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Interactive QA Practice Lab",
  description:
    "Zero-cost interactive SQA practice lab: hunt 8 real bugs in ShopKori, solve EP/BVA & HTTP status drills, export QA templates, and get AI feedback.",
};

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
];

export default function PracticeLabPage() {
  return (
    <div className="bg-gradient-to-b from-[#0F172A] via-[#0F172A] to-white">
      {/* Hero Banner */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/40 bg-[#06B6D4]/15 px-3.5 py-1 font-mono text-xs font-semibold text-[#22D3EE]">
            <FlaskConical className="h-3.5 w-3.5" />
            100% Free Interactive SQA Lab
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Practice Real Software QA —{" "}
            <span className="text-[#22D3EE]">Zero Theory Fluff</span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Built alongside{" "}
            <strong className="text-white">
              Book 01: Practical Manual QA, API &amp; DevTools Handbook
            </strong>
            . Hunt deliberate bugs in ShopKori, sharpen your BVA &amp; HTTP
            status skills, export real QA templates, and get AI rubric feedback.
          </p>
        </div>

        {/* 3 Module Cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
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
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#0284C7] border border-[#E2E8F0]">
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

      {/* Quick ShopKori Spec Reference Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#BAE6FD] bg-[#F0F9FF] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0369A1]">
            <Terminal className="h-4 w-4" />
            ShopKori Reference Requirements (Used in Sandbox &amp; AI Grader)
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
              <p className="font-mono font-bold text-[#0284C7]">REQ-01 • Login</p>
              <p className="mt-1 text-[#334155]">
                Account locks for 15 mins after <strong>3 failed</strong>{" "}
                login attempts.
              </p>
            </div>
            <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
              <p className="font-mono font-bold text-[#0284C7]">REQ-04 • Cart</p>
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
                Code <code className="font-mono font-bold">SAVE10</code> gives
                10% off (max <strong>৳200</strong>) on orders{" "}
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
    </div>
  );
}

