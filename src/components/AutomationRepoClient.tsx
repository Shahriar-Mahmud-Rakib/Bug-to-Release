"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GitBranch,
  Loader2,
  Play,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { PRACTICE_STORAGE_KEYS } from "@/lib/practice-progress";

const WORKFLOW_YML = `name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test`;

interface VerifyResult {
  verified: boolean;
  repo: string;
  workflowName?: string;
  conclusion?: string;
  htmlUrl?: string;
  runAt?: string;
  error?: string;
}

export function AutomationRepoClient() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedYml, setCopiedYml] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(PRACTICE_STORAGE_KEYS.github);
        if (saved) {
          const parsed = JSON.parse(saved) as VerifyResult;
          if (parsed?.verified) {
            setResult(parsed);
            setRepoUrl(parsed.repo || "");
          }
        }
      } catch {
        // ignore
      }
    });
  }, []);

  async function handleCopyWorkflow() {
    try {
      await navigator.clipboard.writeText(WORKFLOW_YML);
      setCopiedYml(true);
      setTimeout(() => setCopiedYml(false), 1800);
    } catch {
      // ignore
    }
  }

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/github/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });
      const data = (await res.json()) as VerifyResult;
      if (!res.ok) {
        setResult({
          verified: false,
          repo: repoUrl,
          error: data.error || "Verification failed.",
        });
        return;
      }
      setResult(data);
      if (data.verified) {
        try {
          localStorage.setItem(
            PRACTICE_STORAGE_KEYS.github,
            JSON.stringify(data)
          );
        } catch {
          // ignore
        }
      }
    } catch {
      setResult({
        verified: false,
        repo: repoUrl,
        error: "Network error verifying GitHub repository.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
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
            GitHub Actions Playwright Portfolio &amp; Verifier
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Book 03 Track: Write Playwright E2E tests for ShopKori, run them on
            GitHub Actions (free on public repos), and verify your green CI run
            here.
          </p>
        </div>

        {result?.verified && (
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-2.5 text-xs font-extrabold text-[#15803D]">
            <ShieldCheck className="h-4 w-4" />
            GitHub Automation Verified
          </div>
        )}
      </div>

      {/* 3-Step Guide */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-2">
          <span className="font-mono text-xs font-bold text-[#0284C7]">
            STEP 01 • WRITE E2E TESTS
          </span>
          <h2 className="text-sm font-extrabold text-[#0F172A]">
            Test ShopKori Core Flows
          </h2>
          <p className="text-xs leading-relaxed text-[#334155]">
            Create a public GitHub repo (e.g.{" "}
            <code className="font-mono font-semibold">
              shopkori-playwright
            </code>
            ) and write Playwright tests covering <strong>login</strong>,{" "}
            <strong>cart</strong>, and <strong>coupon</strong> against{" "}
            <code className="font-mono">/practice/shopkori</code>.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-2">
          <span className="font-mono text-xs font-bold text-[#0284C7]">
            STEP 02 • RUN IN GITHUB ACTIONS
          </span>
          <h2 className="text-sm font-extrabold text-[#0F172A]">
            Free CI on Public Repos
          </h2>
          <p className="text-xs leading-relaxed text-[#334155]">
            Add{" "}
            <code className="font-mono font-semibold">
              .github/workflows/playwright.yml
            </code>{" "}
            below and push to <code className="font-mono">main</code>. GitHub
            runs headless Chromium for free!
          </p>
        </div>

        <div className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-5 shadow-xs space-y-2">
          <span className="font-mono text-xs font-bold text-[#713F12]">
            STEP 03 • AUTO-VERIFY
          </span>
          <h2 className="text-sm font-extrabold text-[#0F172A]">
            Earn Automation Badge
          </h2>
          <p className="text-xs leading-relaxed text-[#713F12]">
            Paste your public repo URL below. Our verifier checks the GitHub
            Actions API for a passing{" "}
            <code className="font-mono font-bold">success</code> run.
          </p>
        </div>
      </div>

      {/* Workflow YAML Card */}
      <div className="overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0F172A] text-white shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs">
          <span className="font-mono font-bold text-[#22D3EE]">
            .github/workflows/playwright.yml
          </span>
          <button
            type="button"
            onClick={handleCopyWorkflow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
          >
            {copiedYml ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#10B981]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Workflow
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
          {WORKFLOW_YML}
        </pre>
      </div>

      {/* Verification Form */}
      <form
        onSubmit={handleVerify}
        className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
          <GitBranch className="h-4 w-4 text-[#0284C7]" />
          Verify Your Public GitHub Repository
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="username/shopkori-playwright or https://github.com/username/shopkori-playwright"
            className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 font-mono text-xs text-[#0F172A] focus:border-[#0284C7] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-6 py-3 text-xs font-extrabold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Verify GitHub Actions
          </button>
        </div>

        {result && (
          <div
            className={`rounded-2xl border p-4 text-xs ${
              result.verified
                ? "border-[#86EFAC] bg-[#ECFDF5] text-[#047857]"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {result.verified ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#10B981]" />
                  <span>
                    Verified! Workflow &ldquo;{result.workflowName}&rdquo;
                    passed on {result.repo}.
                  </span>
                </div>
                {result.htmlUrl && (
                  <a
                    href={result.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-bold underline"
                  >
                    View Run
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-2 font-semibold">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{result.error}</span>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

