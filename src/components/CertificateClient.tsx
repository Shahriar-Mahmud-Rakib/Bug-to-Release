"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  Lock,
  Printer,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  getPracticeProgress,
  type PracticeProgressSummary,
} from "@/lib/practice-progress";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { isValidEmail } from "@/lib/validation";

function computeVerificationCode(name: string, email: string): string {
  const clean = `${name.trim().toUpperCase()}|${email.trim().toLowerCase()}`;
  let hash = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0)
    .toString(36)
    .toUpperCase()
    .slice(0, 6)
    .padEnd(6, "X");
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
  const [hasFullTrackDistinction, setHasFullTrackDistinction] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [generatedName, setGeneratedName] = useState("");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [formError, setFormError] = useState("");
  const [issueDate, setIssueDate] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      setProgress(getPracticeProgress());
      setIssueDate(
        new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
    });

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) return;
      if (user.email) setStudentEmail(user.email);
      const metaName =
        (user.user_metadata?.full_name as string | undefined) || "";
      if (metaName) setStudentName(metaName);

      if (data.session?.access_token) {
        try {
          const res = await fetch("/api/learn/progress", {
            headers: {
              Authorization: `Bearer ${data.session.access_token}`,
            },
          });
          if (res.ok) {
            const pData = (await res.json()) as {
              days?: Array<{ day_number: number }>;
              progress?: {
                is_pro_unlocked?: boolean;
                completed_days?: number[];
              } | null;
            };
            const totalDays = pData.days?.length || 7;
            const completed = pData.progress?.completed_days?.length || 0;
            if (pData.progress?.is_pro_unlocked && completed >= totalDays) {
              setHasFullTrackDistinction(true);
            }
          }
        } catch {
          // ignore
        }
      }
    });
  }, []);

  const isEligible = progress.overallPercent >= 80;
  const tierLabel = hasFullTrackDistinction
    ? "Certified SQA Practitioner — Full Track & Lab"
    : "Certified Manual QA & Web/API Fundamentals";

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    const cleanName = studentName.trim();
    const cleanEmail = studentEmail.trim().toLowerCase();

    if (cleanName.length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    const code = computeVerificationCode(cleanName, cleanEmail);
    setIssuing(true);
    try {
      await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          fullName: cleanName,
          email: cleanEmail,
          tier: tierLabel,
          practicePercent: progress.overallPercent,
        }),
      });
    } catch {
      // Allow local print even if network request fails
    } finally {
      setIssuing(false);
    }

    setGeneratedName(cleanName);
    setGeneratedEmail(cleanEmail);
  }

  const verificationCode = computeVerificationCode(
    generatedName,
    generatedEmail
  );

  const verifyUrl = `https://bug-to-release.vercel.app/verify/${verificationCode}`;
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    verifyUrl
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
            100% skill-earned: complete{" "}
            <strong>≥80% of the Practice Lab challenges</strong> to unlock your
            verifiable certificate.
          </p>
        </div>

        <div className="rounded-2xl border border-[#BAE6FD] bg-white px-4 py-3 shadow-xs">
          <p className="font-mono text-[10px] font-bold text-[#0369A1]">
            CURRENT PROGRESS
          </p>
          <p className="font-mono text-lg font-extrabold text-[#0F172A]">
            {progress.overallPercent}% / 80%
          </p>
        </div>
      </div>

      {/* Skill-Based Eligibility Gate */}
      {!isEligible && (
        <div className="print:hidden grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
              <Lock className="h-4 w-4 text-[#F59E0B]" />
              Complete ≥80% of Practice Lab to Unlock
            </div>
            <p className="text-xs leading-relaxed text-[#334155]">
              Certificates cannot be purchased or bypassed—they are earned
              strictly through hands-on QA practice. You are currently at{" "}
              <strong className="text-[#0284C7]">
                {progress.overallPercent}%
              </strong>
              . Finish challenges in ShopKori Bug-Hunt, EP/BVA Drills, API
              Playground, SQLite Lab, and Python Lab to reach 80%.
            </p>
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7]"
            >
              Continue Practice Labs
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-3xl border border-[#BAE6FD] bg-[#F0F9FF] p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
              <Sparkles className="h-4 w-4 text-[#0284C7]" />
              Earn &ldquo;Full Track &amp; Lab&rdquo; Distinction
            </div>
            <p className="text-xs leading-relaxed text-[#334155]">
              Learners who complete <strong>both ≥80% Practice Lab</strong>{" "}
              AND the <strong>30-Day SQA Mastery Track</strong> (unlocked via
              Book 01) automatically earn the{" "}
              <strong>
                &ldquo;Certified SQA Practitioner — Full Track &amp; Lab&rdquo;
              </strong>{" "}
              distinction on their certificate.
            </p>
            <Link
              href="/practice?tab=track"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0284C7] bg-white px-4 py-2.5 text-xs font-bold text-[#0284C7] hover:bg-[#E0F2FE]"
            >
              Open 30-Day Track
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Name & Email Input Form when Eligible */}
      {isEligible && (
        <form
          onSubmit={handleGenerate}
          className="print:hidden space-y-4 rounded-2xl border border-[#86EFAC] bg-[#ECFDF5] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#047857]">
              <CheckCircle2 className="h-4 w-4" />
              Certificate Earned ({progress.overallPercent}% Completed)! Enter
              your details:
            </div>
            {hasFullTrackDistinction && (
              <span className="rounded-full bg-[#FEF9C3] px-3 py-0.5 font-mono text-[10px] font-bold text-[#854D0E]">
                Full Track &amp; Lab Distinction
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                Full Name *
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
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#86EFAC] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A]"
              />
            </div>
            <button
              type="submit"
              disabled={issuing}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7] disabled:opacity-60"
            >
              {issuing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Award className="h-4 w-4 text-[#F59E0B]" />
              )}
              Generate Certificate
            </button>
          </div>
          {formError && (
            <p className="text-xs font-medium text-rose-600">{formError}</p>
          )}
        </form>
      )}

      {/* Printable Certificate */}
      {isEligible && generatedName && (
        <div className="space-y-4">
          <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/verify/${verificationCode}`}
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Public Verification Link: /verify/{verificationCode} →
            </Link>
            <div className="flex flex-wrap gap-3">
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
                  {tierLabel}
                </h2>
              </div>

              <p className="text-sm text-[#334155]">This is proudly awarded to</p>

              <p className="inline-block border-b-2 border-[#FACC15] px-6 pb-2 text-3xl font-extrabold text-[#0F172A] sm:text-5xl">
                {generatedName}
              </p>

              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#334155]">
                For successfully completing the{" "}
                <strong>Bug to Release Interactive SQA Practice Lab</strong> (
                {progress.overallPercent}% mastery), demonstrating hands-on
                proficiency in Test Design (EP/BVA), DevTools Forensics, API
                Testing, SQL Queries, and Defect Reporting.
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
