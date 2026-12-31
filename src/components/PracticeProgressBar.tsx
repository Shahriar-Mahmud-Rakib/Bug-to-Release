"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  ArrowRight,
  GitBranch,
  LogOut,
  UserCheck,
  X,
} from "lucide-react";
import {
  getLabProfile,
  getOrCreateLabSessionId,
  getPracticeProgress,
  PRACTICE_TOTALS,
  setLabProfile,
  syncPracticeProgressToServer,
  type LabProfile,
  type PracticeProgressSummary,
} from "@/lib/practice-progress";
import { isValidEmail } from "@/lib/validation";

export function PracticeProgressBar() {
  const [progress, setProgress] = useState<PracticeProgressSummary>({
    shopkoriDone: 0,
    drillsDone: 0,
    apiDone: 0,
    sqlDone: 0,
    pythonDone: 0,
    githubVerified: false,
    overallPercent: 0,
  });

  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [labProfile, setLabProfileState] = useState<LabProfile | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setProgress(getPracticeProgress());
      const existing = getLabProfile();
      setLabProfileState(existing);
      void syncPracticeProgressToServer(
        existing
          ? { email: existing.email, fullName: existing.fullName || null }
          : undefined
      );
    });
  }, []);

  async function handleSaveLabProfile(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanName = nameInput.trim();
    if (!isValidEmail(cleanEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    setFormError("");
    setSaving(true);
    try {
      const next: LabProfile = { email: cleanEmail, fullName: cleanName };
      setLabProfile(next);
      setLabProfileState(next);
      await syncPracticeProgressToServer({
        email: next.email,
        fullName: next.fullName || null,
      });
      setSaveModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  function handleSignOutLab() {
    const sid = getOrCreateLabSessionId();
    void fetch("/api/presence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "lab", sessionId: sid, isOnline: false }),
    }).catch(() => {});
    setLabProfile(null);
    setLabProfileState(null);
    setNameInput("");
    setEmailInput("");
  }

  return (
    <>
      <div className="rounded-2xl border border-[#06B6D4]/40 bg-white/10 p-4 sm:p-5 text-white backdrop-blur-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
              Your Overall Lab Progress
            </span>
            <h2 className="mt-0.5 text-base font-extrabold text-white sm:text-lg">
              {progress.overallPercent}% Complete
              {progress.overallPercent >= 80
                ? " — Certificate Unlocked!"
                : " (Reach 80% to earn your skill-verified certificate)"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {labProfile ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-white">
                <UserCheck className="h-3.5 w-3.5 text-[#34D399]" />
                <span>{labProfile.email}</span>
                <button
                  type="button"
                  onClick={handleSignOutLab}
                  title="Sign out of Free Practice Lab"
                  className="ml-1 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-200 transition hover:bg-rose-500/80 hover:text-white"
                >
                  <LogOut className="h-3 w-3" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSaveModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
                Save Progress
              </button>
            )}
            {progress.githubVerified && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/50 bg-[#10B981]/20 px-3 py-2 font-mono text-[11px] font-bold text-[#34D399]">
                <GitBranch className="h-3.5 w-3.5" />
                GitHub Automation Verified
              </span>
            )}
            <Link
              href="/practice/certificate"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-4 py-2 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:brightness-105"
            >
              <Award className="h-4 w-4" />
              Certificate
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] via-[#22D3EE] to-[#10B981] transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(3, progress.overallPercent))}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
          <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
            <p className="text-[10px] text-slate-300">ShopKori Bugs</p>
            <p className="font-mono font-bold text-white">
              {progress.shopkoriDone}/{PRACTICE_TOTALS.shopkori}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
            <p className="text-[10px] text-slate-300">EP/BVA &amp; HTTP</p>
            <p className="font-mono font-bold text-white">
              {progress.drillsDone}/{PRACTICE_TOTALS.drills}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
            <p className="text-[10px] text-slate-300">API Playground</p>
            <p className="font-mono font-bold text-white">
              {progress.apiDone}/{PRACTICE_TOTALS.api}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
            <p className="text-[10px] text-slate-300">SQLite Lab</p>
            <p className="font-mono font-bold text-white">
              {progress.sqlDone}/{PRACTICE_TOTALS.sql}
            </p>
          </div>
          <div className="col-span-2 rounded-xl bg-white/10 px-2.5 py-1.5 sm:col-span-1">
            <p className="text-[10px] text-slate-300">Python SQA</p>
            <p className="font-mono font-bold text-white">
              {progress.pythonDone}/{PRACTICE_TOTALS.python}
            </p>
          </div>
        </div>
      </div>

      {saveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSaveModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-[#0F172A] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
                  Free Practice Lab
                </span>
                <h3 className="mt-1.5 text-lg font-extrabold text-[#0F172A]">
                  Save Your Lab Progress
                </h3>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Enter your name &amp; email to save your Practice Lab score
                  (separate from 30-Day Track login).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLabProfile} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                  Full Name (for Certificate)
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g., Shahriar Mahmud"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              {formError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0369A1] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Lab Progress"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
