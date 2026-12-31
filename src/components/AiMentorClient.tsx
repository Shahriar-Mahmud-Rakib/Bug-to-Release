"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type AiMode = "grader" | "tutor";

interface QuotaState {
  used: number;
  limit: number;
  remaining: number;
  isVerifiedBuyer: boolean;
}

const SAMPLE_BUG_REPORT = `Title: Coupon SAVE10 gives more than 200 BDT discount on large orders
Steps:
1. Add 3 items of 1000 BDT (Subtotal = 3000 BDT)
2. Apply coupon SAVE10
Expected: Discount should be capped at 200 BDT (REQ-05)
Actual: Discount applied is 300 BDT`;

export function AiMentorClient() {
  const [mode, setMode] = useState<AiMode>("grader");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [showBuyerUnlock, setShowBuyerUnlock] = useState(false);
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerRef, setBuyerRef] = useState("");
  const [quota, setQuota] = useState<QuotaState>({
    used: 0,
    limit: 2,
    remaining: 2,
    isVerifiedBuyer: false,
  });

  const refreshQuota = useCallback(async (email = "", ref = "") => {
    try {
      const qs = new URLSearchParams();
      if (email.trim()) qs.set("email", email.trim());
      if (ref.trim()) qs.set("ref", ref.trim());
      const res = await fetch(`/api/ai/evaluate?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const d = (await res.json()) as QuotaState;
        setQuota(d);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void refreshQuota();
    });
  }, [refreshQuota]);

  async function handleUnlockBuyer(e: FormEvent) {
    e.preventDefault();
    await refreshQuota(buyerEmail, buyerRef);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          input,
          buyerEmail: buyerEmail.trim() || undefined,
          buyerRef: buyerRef.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        feedback?: string;
        error?: string;
        used?: number;
        limit?: number;
        remaining?: number;
        isVerifiedBuyer?: boolean;
      };
      if (!res.ok) {
        setError(data.error || "Could not evaluate right now.");
        if (typeof data.limit === "number") {
          setQuota({
            used: data.used ?? quota.used,
            limit: data.limit,
            remaining: data.remaining ?? 0,
            isVerifiedBuyer: Boolean(data.isVerifiedBuyer),
          });
        }
        return;
      }
      setFeedback(data.feedback || "");
      if (typeof data.limit === "number") {
        setQuota({
          used: data.used ?? quota.used,
          limit: data.limit,
          remaining: data.remaining ?? 0,
          isVerifiedBuyer: Boolean(data.isVerifiedBuyer),
        });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Practice Lab
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Free-Tier AI QA Grader &amp; Book Tutor
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Get instant SQA rubric grading (0–10) or ask Book 01 QA questions
            in Bangla &amp; English.
          </p>
        </div>

        {/* Daily Quota Pill */}
        <div className="rounded-2xl border border-[#BAE6FD] bg-white px-4 py-3 shadow-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#0284C7]" />
            <span className="font-mono text-xs font-bold text-[#0F172A]">
              Today&apos;s Checks: {quota.remaining} / {quota.limit} left
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#64748B]">
            {quota.isVerifiedBuyer
              ? "✅ Verified Book Buyer (10/day unlocked)"
              : "Free Tier (2/day) • Buyers get 10/day"}
          </p>
        </div>
      </div>

      {/* Verified Buyer 10/day Unlock Bar */}
      <div className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-bold text-[#713F12]">
            <ShieldCheck className="h-4 w-4 text-[#15803D]" />
            {quota.isVerifiedBuyer
              ? "Verified Buyer Mode Active — 10 AI Checks/Day Unlocked!"
              : "Bought Book 01? Verify your Order ID / TrxID to unlock 10 checks/day."}
          </span>
          <button
            type="button"
            onClick={() => setShowBuyerUnlock((p) => !p)}
            className="rounded-lg border border-[#FDE047] bg-white px-3 py-1 text-xs font-bold text-[#0F172A] hover:border-[#0284C7]"
          >
            {showBuyerUnlock ? "Hide" : "Verify Order"}
          </button>
        </div>

        {showBuyerUnlock && (
          <form
            onSubmit={handleUnlockBuyer}
            className="mt-3 grid gap-2.5 sm:grid-cols-3"
          >
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="Checkout Email"
              className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
            <input
              type="text"
              required
              value={buyerRef}
              onChange={(e) => setBuyerRef(e.target.value)}
              placeholder="6-digit Order ID or TrxID"
              className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A]"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0284C7]"
            >
              Unlock 10/Day
            </button>
          </form>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("grader");
            setFeedback("");
            setError("");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            mode === "grader"
              ? "bg-[#0F172A] text-white shadow-sm"
              : "border border-[#E2E8F0] bg-white text-[#334155]"
          }`}
        >
          <ClipboardCheck className="h-4 w-4 text-[#22D3EE]" />
          Bug Report &amp; Test Case Grader
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("tutor");
            setFeedback("");
            setError("");
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            mode === "tutor"
              ? "bg-[#0F172A] text-white shadow-sm"
              : "border border-[#E2E8F0] bg-white text-[#334155]"
          }`}
        >
          <MessageSquare className="h-4 w-4 text-[#F59E0B]" />
          Ask SQA Tutor (Book 01)
        </button>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-[#0F172A]">
            {mode === "grader"
              ? "Paste your ShopKori Bug Report or Test Cases (Bangla or English)"
              : "Ask any Manual QA, DevTools, STLC, Test Design, or HTTP Status question"}
          </label>
          {mode === "grader" && (
            <button
              type="button"
              onClick={() => setInput(SAMPLE_BUG_REPORT)}
              className="font-mono text-[11px] font-bold text-[#0284C7] hover:underline"
            >
              Load Sample Bug Report
            </button>
          )}
        </div>

        <textarea
          rows={6}
          required
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "grader"
              ? "Title, Preconditions, Steps to Reproduce, Expected vs Actual Result..."
              : "e.g., BVA আর Equivalence Partitioning এর মধ্যে পার্থক্য কী? ShopKori দিয়ে বুঝিয়ে বলো।"
          }
          className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:bg-white focus:outline-none"
        />

        {error && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || quota.remaining <= 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Bot className="h-4 w-4" />
          )}
          {mode === "grader" ? "Grade My Submission" : "Ask SQA Tutor"}
        </button>
      </form>

      {/* AI Response */}
      {feedback && (
        <div className="rounded-3xl border border-[#10B981] bg-[#ECFDF5] p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#047857]">
            <CheckCircle2 className="h-5 w-5" />
            AI Mentor Feedback
          </div>
          <div className="whitespace-pre-wrap rounded-2xl border border-[#A7F3D0] bg-white p-5 text-sm leading-relaxed text-[#0F172A]">
            {feedback}
          </div>
        </div>
      )}
    </div>
  );
}

