"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PRACTICE_STORAGE_KEYS } from "@/lib/practice-progress";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Globe,
  Layers,
  XCircle,
} from "lucide-react";

type DrillTab = "bva" | "http" | "templates";

interface BvaQuestion {
  id: string;
  title: string;
  spec: string;
  prompt: string;
  options: Array<{ label: string; correct: boolean }>;
  explanation: string;
}

const BVA_QUESTIONS: BvaQuestion[] = [
  {
    id: "bva-1",
    title: "ShopKori Cart Quantity (REQ-04)",
    spec: "Valid quantity range: 1 to 10 (integers only).",
    prompt:
      "Which set represents the exact 6-point Boundary Value Analysis (Min-1, Min, Min+1, Max-1, Max, Max+1)?",
    options: [
      { label: "0, 1, 2, 9, 10, 11", correct: true },
      { label: "1, 5, 10, 15, 20", correct: false },
      { label: "-1, 0, 5, 10, 12", correct: false },
    ],
    explanation:
      "For a closed range [1, 10], the 6 BVA test values are 0 (invalid), 1 (min), 2 (min+1), 9 (max-1), 10 (max), and 11 (invalid).",
  },
  {
    id: "bva-2",
    title: "Coupon SAVE10 Minimum Spend (REQ-05)",
    spec: "Coupon SAVE10 activates when subtotal >= ৳1000.",
    prompt:
      "Which boundary test values catch off-by-one (> 1000 vs >= 1000) bugs fastest?",
    options: [
      { label: "৳500, ৳1500, ৳3000", correct: false },
      { label: "৳999, ৳1000, ৳1001", correct: true },
      { label: "৳0, ৳100, ৳2000", correct: false },
    ],
    explanation:
      "Testing ৳999 (must fail), ৳1000 (exact boundary — must pass), and ৳1001 (must pass) immediately exposes '>' vs '>=' defects.",
  },
  {
    id: "bva-3",
    title: "Equivalence Partitioning: Free Delivery (REQ-06)",
    spec: "Standard delivery applies on ৳1–৳1999; Free delivery applies on ৳2000+.",
    prompt: "How many Equivalence Partitions exist for order subtotal?",
    options: [
      { label: "1 partition (all positive numbers)", correct: false },
      {
        label: "3 partitions (<= ৳0 Invalid, ৳1–৳1999 Paid Delivery, >= ৳2000 Free)",
        correct: true,
      },
      { label: "5 partitions (every ৳500)", correct: false },
    ],
    explanation:
      "One invalid partition (<= 0) and two valid partitions with distinct behavior (1–1999 paid, 2000+ free) = 3 partitions.",
  },
  {
    id: "bva-4",
    title: "Login Lockout Boundary (REQ-01)",
    spec: "Account locks after 3 consecutive failed login attempts.",
    prompt: "Which sequence verifies the exact lockout boundary?",
    options: [
      {
        label: "Fail #1 (Allowed), Fail #2 (Allowed), Fail #3 (Locked)",
        correct: true,
      },
      { label: "Fail #1 (Locked), Fail #2 (Locked)", correct: false },
      { label: "Fail #1–3 (Allowed), Fail #4 (Locked)", correct: false },
    ],
    explanation:
      "If it locks on Fail #4 instead of Fail #3, that's a classic off-by-one security defect (like Bug #1 in ShopKori!).",
  },
];

interface HttpQuestion {
  id: string;
  scenario: string;
  correctCode: string;
  options: string[];
  explanation: string;
}

const HTTP_QUESTIONS: HttpQuestion[] = [
  {
    id: "http-1",
    scenario: "GET /api/books/book-1 succeeds and returns JSON book data.",
    correctCode: "200",
    options: ["200", "201", "204", "400"],
    explanation: "200 OK is standard for successful GET reads.",
  },
  {
    id: "http-2",
    scenario: "POST /api/orders successfully creates a new order record.",
    correctCode: "201",
    options: ["200", "201", "409", "500"],
    explanation: "201 Created confirms a new resource was created on the server.",
  },
  {
    id: "http-3",
    scenario: "Client sends malformed JSON syntax to POST /api/orders.",
    correctCode: "400",
    options: ["400", "401", "403", "404"],
    explanation: "400 Bad Request indicates malformed syntax or missing fields.",
  },
  {
    id: "http-4",
    scenario: "User calls GET /api/admin/orders without logging in (no session cookie).",
    correctCode: "401",
    options: ["400", "401", "403", "422"],
    explanation: "401 Unauthorized means authentication is missing or invalid.",
  },
  {
    id: "http-5",
    scenario: "Authenticated regular user tries to access an Admin-only delete endpoint.",
    correctCode: "403",
    options: ["401", "403", "404", "409"],
    explanation: "403 Forbidden means you are logged in, but lack permission.",
  },
  {
    id: "http-6",
    scenario: "GET /api/ebooks/non-existent-slug cannot find the requested book.",
    correctCode: "404",
    options: ["400", "403", "404", "500"],
    explanation: "404 Not Found means the requested resource does not exist.",
  },
  {
    id: "http-7",
    scenario: "POST /api/coupons tries to create 'LAUNCH50' which already exists.",
    correctCode: "409",
    options: ["400", "404", "409", "422"],
    explanation: "409 Conflict indicates a duplicate or state conflict.",
  },
  {
    id: "http-8",
    scenario: "Valid JSON is sent, but semantic validation fails (e.g. negative price -50).",
    correctCode: "422",
    options: ["401", "404", "422", "500"],
    explanation:
      "422 Unprocessable Entity means syntax is valid JSON, but business rules failed.",
  },
  {
    id: "http-9",
    scenario: "Bot sends 50 requests in 10 seconds to /api/orders/track.",
    correctCode: "429",
    options: ["403", "409", "429", "503"],
    explanation: "429 Too Many Requests is returned by rate limiters.",
  },
  {
    id: "http-10",
    scenario: "Unhandled null-pointer exception crashes the backend route.",
    correctCode: "500",
    options: ["400", "422", "429", "500"],
    explanation: "500 Internal Server Error indicates an unexpected server crash.",
  },
];

const TEMPLATES = [
  {
    id: "testcase",
    title: "Test Case Template (CSV)",
    fileName: "bug-to-release-test-case-template.csv",
    content: `Test Case ID,Requirement ID,Module,Title,Preconditions,Test Steps,Test Data,Expected Result,Actual Result,Status
TC-001,REQ-01,Auth,Verify account locks on 3rd failed login,Valid user exists,1. Enter valid email 2. Enter wrong password 3 times,WrongPass123,Account locks for 15 mins on 3rd attempt,,Pending
TC-002,REQ-04,Cart,Verify cart quantity max boundary (10),1 item in cart,1. Increase qty to 10 2. Try increasing to 11,Qty=10 & 11,Qty 10 allowed; Qty 11 blocked,,Pending`,
  },
  {
    id: "bugreport",
    title: "Bug Report Template (CSV)",
    fileName: "bug-to-release-bug-report-template.csv",
    content: `Bug ID,Module,Title,Severity,Priority,Environment,Steps to Reproduce,Expected Result,Actual Result,Evidence
BUG-001,Coupon,SAVE10 exceeds 200 BDT max cap on orders above 2000 BDT,High,P1,Chrome 131 / Web,1. Add 3000 BDT item 2. Apply SAVE10,Discount capped at 200 BDT,Discount applied as 300 BDT,Screenshot + Network HAR`,
  },
  {
    id: "rtm",
    title: "Requirements Traceability Matrix / RTM (CSV)",
    fileName: "bug-to-release-rtm-template.csv",
    content: `Requirement ID,Requirement Summary,Test Case IDs,Coverage Status,Linked Bug IDs,Release Sign-Off
REQ-01,Lock account after 3 failed login attempts,TC-001,Covered,BUG-001,Blocked
REQ-04,Cart quantity restricted to 1-10,TC-002,Covered,BUG-002,Blocked
REQ-05,SAVE10 gives 10% off up to 200 BDT on 1000+,TC-003,Covered,BUG-004,Blocked`,
  },
];

export function PracticeDrillsClient() {
  const [tab, setTab] = useState<DrillTab>("bva");
  const [bvaAnswers, setBvaAnswers] = useState<Record<string, number>>({});
  const [httpAnswers, setHttpAnswers] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const solvedIds: string[] = [];
    for (const q of BVA_QUESTIONS) {
      const idx = bvaAnswers[q.id];
      if (idx !== undefined && q.options[idx]?.correct) solvedIds.push(q.id);
    }
    for (const q of HTTP_QUESTIONS) {
      if (httpAnswers[q.id] === q.correctCode) solvedIds.push(q.id);
    }
    if (solvedIds.length > 0) {
      try {
        const existingRaw = localStorage.getItem(PRACTICE_STORAGE_KEYS.drills);
        const existing = existingRaw ? (JSON.parse(existingRaw) as string[]) : [];
        const merged = Array.from(new Set([...(Array.isArray(existing) ? existing : []), ...solvedIds]));
        localStorage.setItem(PRACTICE_STORAGE_KEYS.drills, JSON.stringify(merged));
      } catch {
        // ignore
      }
    }
  }, [bvaAnswers, httpAnswers]);

  const bvaScore = BVA_QUESTIONS.reduce((acc, q) => {
    const idx = bvaAnswers[q.id];
    if (idx !== undefined && q.options[idx]?.correct) return acc + 1;
    return acc;
  }, 0);

  const httpScore = HTTP_QUESTIONS.reduce((acc, q) => {
    if (httpAnswers[q.id] === q.correctCode) return acc + 1;
    return acc;
  }, 0);

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  }

  function handleDownloadCsv(fileName: string, content: string) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Practice Lab
        </Link>
        <h1 className="mt-3 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Instant SQA Drills &amp; Templates
        </h1>
        <p className="mt-1 text-sm text-[#334155]">
          100% browser-evaluated drills (0 AI tokens) + downloadable CSV QA
          templates.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "bva" as const, label: "EP / BVA Drills", icon: Layers },
          { id: "http" as const, label: "HTTP Status Codes", icon: Globe },
          {
            id: "templates" as const,
            label: "QA Templates (CSV)",
            icon: FileSpreadsheet,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? "bg-[#0F172A] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#0284C7]"
              }`}
            >
              <Icon className="h-4 w-4 text-[#06B6D4]" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: EP / BVA */}
      {tab === "bva" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] px-5 py-3 text-xs font-bold text-[#0369A1]">
            <span>Boundary Value Analysis &amp; Equivalence Partitioning</span>
            <span className="font-mono">
              Score: {bvaScore} / {BVA_QUESTIONS.length}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {BVA_QUESTIONS.map((q) => {
              const selected = bvaAnswers[q.id];
              const answered = selected !== undefined;
              const isRight = answered && q.options[selected]?.correct;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
                >
                  <p className="font-mono text-[11px] font-bold text-[#0284C7]">
                    {q.title}
                  </p>
                  <p className="rounded-lg bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#334155]">
                    {q.spec}
                  </p>
                  <p className="text-sm font-bold text-[#0F172A]">{q.prompt}</p>

                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const picked = selected === idx;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            setBvaAnswers((prev) => ({
                              ...prev,
                              [q.id]: idx,
                            }))
                          }
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                            picked
                              ? opt.correct
                                ? "border-[#10B981] bg-[#DCFCE7] text-[#15803D]"
                                : "border-rose-300 bg-rose-50 text-rose-700"
                              : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#0284C7]"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {picked &&
                            (opt.correct ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            ) : (
                              <XCircle className="h-4 w-4 shrink-0" />
                            ))}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <p
                      className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        isRight
                          ? "bg-[#ECFDF5] text-[#047857]"
                          : "bg-[#FEFCE8] text-[#713F12]"
                      }`}
                    >
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: HTTP STATUS CODES */}
      {tab === "http" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] px-5 py-3 text-xs font-bold text-[#0369A1]">
            <span>HTTP Status Code Challenge (10 Essential API Codes)</span>
            <span className="font-mono">
              Score: {httpScore} / {HTTP_QUESTIONS.length}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {HTTP_QUESTIONS.map((q) => {
              const chosen = httpAnswers[q.id];
              const isRight = chosen === q.correctCode;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
                >
                  <p className="text-sm font-bold text-[#0F172A]">
                    {q.scenario}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {q.options.map((code) => {
                      const picked = chosen === code;
                      const correct = code === q.correctCode;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() =>
                            setHttpAnswers((prev) => ({
                              ...prev,
                              [q.id]: code,
                            }))
                          }
                          className={`rounded-xl border py-2 font-mono text-xs font-extrabold transition ${
                            picked
                              ? correct
                                ? "border-[#10B981] bg-[#DCFCE7] text-[#15803D]"
                                : "border-rose-300 bg-rose-50 text-rose-700"
                              : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0284C7]"
                          }`}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>
                  {chosen && (
                    <p
                      className={`rounded-xl px-3 py-2 text-xs ${
                        isRight
                          ? "bg-[#ECFDF5] text-[#047857]"
                          : "bg-[#FEFCE8] text-[#713F12]"
                      }`}
                    >
                      <strong>{q.correctCode}:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TEMPLATES */}
      {tab === "templates" && (
        <div className="space-y-4">
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {tpl.title}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(tpl.id, tpl.content)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0284C7]"
                  >
                    {copiedId === tpl.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadCsv(tpl.fileName, tpl.content)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono text-[11px] leading-relaxed text-slate-200">
                {tpl.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

