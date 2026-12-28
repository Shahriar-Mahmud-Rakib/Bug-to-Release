"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  Lock,
  Printer,
  Share2,
  ShieldCheck,
} from "lucide-react";
import {
  getPracticeProgress,
  type PracticeProgressSummary,
} from "@/lib/practice-progress";
import { isValidEmail } from "@/lib/validation";

function computeVerificationCode(name: string): string {
  const clean = name.trim().toUpperCase() || "SQA";
  let hash = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(36).toUpperCase().slice(0, 4).padEnd(4, "X");
  return `BTR-QA-${suffix}`;
}

export function CertificateClient() {
  const [progress, setProgress] = useState<PracticeProgressSummary>({
    shopkoriDone: 0,
    drillsDone: 0,
    apiDone: 0,
    sqlDone: 0,
    pythonDone: 0,
    githubVerified: false,
    overallPercent: 0,
  });
  const [buyerUnlocked, setBuyerUnlocked] = useState(false);
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerRef, setBuyerRef] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");

  const [studentName, setStudentName] = useState("");
  const [generatedName, setGeneratedName] = useState("");
  const [issueDate, setIssueDate] = useState("");

  useEffect(() => {
    setProgress(getPracticeProgress());
    setIssueDate(
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const isEligible = progress.overallPercent >= 80 || buyerUnlocked;

  async function handleBuyerUnlock(e: FormEvent) {
    e.preventDefault();
    setUnlockError("");
    if (!isValidEmail(buyerEmail)) {
      setUnlockError("Please enter a valid email address.");
      return;
    }
    setUnlocking(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: buyerEmail.trim().toLowerCase(),
          ref: buyerRef.trim().replace(/^#/, ""),
        }),
      });
      const data = (await res.json()) as {
        order?: { status?: string; name?: string };
        error?: string;
      };
      if (!res.ok || data.order?.status !== "verified") {
        setUnlockError(
          data.error ||
            "Order is not verified yet. Please check /track-order first."
        );
        return;
      }
      setBuyerUnlocked(true);
      if (data.order?.name && !studentName) {
        setStudentName(data.order.name);
      }
    } catch {
      setUnlockError("Network error verifying order.");
    } finally {
      setUnlocking(false);
    }
  }

  function handleGenerate(e: FormEvent) {
    e.preventDefault();
    if (!studentName.trim()) return;
    setGeneratedName(studentName.trim());
  }

  const verificationCode = computeVerificationCode(generatedName);

  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    "https://bug-to-release.vercel.app/practice/certificate"
  )}`;

  return (
    <div className="space-y-8">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Practice Lab
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Practice Lab Certificate
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Complete ≥80% of the Practice Lab or verify your Book 01 order to
            generate your certificate.
          </p>
        </div>

        <div className="rounded-2xl border border-[#BAE6FD] bg-white px-4 py-3 shadow-xs">
          <p className="font-mono text-[10px] font-bold text-[#0369A1]">
            CURRENT PROGRESS
          </p>
          <p className="font-mono text-lg font-extrabold text-[#0F172A]">
            {progress.overallPercent}%
          </p>
        </div>
      </div>

      {/* Unlock Gate if < 80% and not buyerUnlocked */}
      {!isEligible && (
        <div className="print:hidden grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
              <Lock className="h-4 w-4 text-[#F59E0B]" />
              Option 1: Complete 80% of Free Practice Labs
            </div>
            <p className="text-xs leading-relaxed text-[#334155]">
              You are currently at{" "}
              <strong className="text-[#0284C7]">
                {progress.overallPercent}%
              </strong>
              . Finish challenges in ShopKori Bug-Hunt, EP/BVA Drills, API
              Playground, and SQLite Lab to reach 80%.
            </p>
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7]"
            >
              Continue Practice Labs
            </Link>
          </div>

          <form
            onSubmit={handleBuyerUnlock}
            className="rounded-3xl border border-[#FACC15] bg-[#FEFCE8] p-6 shadow-sm space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
              <ShieldCheck className="h-4 w-4 text-[#15803D]" />
              Option 2: Unlock Immediately with Book 01 Order
            </div>
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="Checkout Email"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
            <input
              type="text"
              required
              value={buyerRef}
              onChange={(e) => setBuyerRef(e.target.value)}
              placeholder="6-digit Order ID or TrxID"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A]"
            />
            {unlockError && (
              <p className="text-xs font-medium text-rose-600">{unlockError}</p>
            )}
            <button
              type="submit"
              disabled={unlocking}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0369A1] disabled:opacity-60"
            >
              {unlocking && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Verify &amp; Unlock Certificate
            </button>
          </form>
        </div>
      )}

      {/* Name Input Form when Eligible */}
      {isEligible && (
        <form
          onSubmit={handleGenerate}
          className="print:hidden flex flex-col gap-3 rounded-2xl border border-[#86EFAC] bg-[#ECFDF5] p-5 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#047857]">
              <CheckCircle2 className="h-4 w-4" />
              Certificate Unlocked! Enter Your Full Name:
            </label>
            <input
              type="text"
              required
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="e.g., Tanvir Ahmed"
              className="w-full rounded-xl border border-[#86EFAC] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7]"
          >
            <Award className="h-4 w-4 text-[#F59E0B]" />
            Generate Certificate
          </button>
        </form>
      )}

      {/* Printable Certificate */}
      {isEligible && generatedName && (
        <div className="space-y-4">
          <div className="print:hidden flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0369A1]"
            >
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </button>
            <a
              href={linkedInShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1E293B]"
            >
              <Share2 className="h-4 w-4 text-[#22D3EE]" />
              Share on LinkedIn
            </a>
          </div>

          <div className="relative overflow-hidden rounded-3xl border-4 border-[#0F172A] bg-white p-8 sm:p-14 shadow-2xl">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E0F2FE]" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#FEF9C3]" />

            <div className="relative z-10 text-center space-y-6">
              <div className="flex items-center justify-center gap-3">
                <Image
                  src="/logo.png"
                  alt="Bug to Release"
                  width={44}
                  height={44}
                  className="rounded-xl border border-[#BAE6FD] bg-white p-1"
                />
                <span className="font-mono text-base font-extrabold text-[#0F172A]">
                  &lt; Bug to Release /&gt;
                </span>
              </div>

              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#0284C7]">
                  Certificate of Completion
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-[#0F172A] sm:text-4xl">
                  Certified Manual QA &amp; Web/API Fundamentals
                </h2>
              </div>

              <p className="text-sm text-[#334155]">This is proudly awarded to</p>

              <p className="border-b-2 border-[#FACC15] pb-2 text-3xl font-extrabold text-[#0F172A] sm:text-5xl inline-block px-6">
                {generatedName}
              </p>

              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#334155]">
                For successfully completing the{" "}
                <strong>Bug to Release Interactive SQA Practice Lab</strong>,
                demonstrating hands-on proficiency in Test Design (EP/BVA),
                DevTools Forensics, API Testing, SQL Queries, and Defect
                Reporting.
              </p>

              <div className="grid gap-4 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3 text-xs">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#64748B]">
                    Issued Date
                  </p>
                  <p className="mt-1 font-bold text-[#0F172A]">{issueDate}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#64748B]">
                    Verification ID
                  </p>
                  <p className="mt-1 font-mono font-extrabold text-[#0284C7]">
                    {verificationCode}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#64748B]">
                    Issued By
                  </p>
                  <p className="mt-1 font-bold text-[#0F172A]">
                    Bug to Release SQA Lab
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

