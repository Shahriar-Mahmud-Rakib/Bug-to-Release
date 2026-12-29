"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, ArrowRight, GitBranch, UserCheck } from "lucide-react";
import { AuthModal } from "@/components/AuthModal";
import {
  getPracticeProgress,
  PRACTICE_TOTALS,
  syncPracticeProgressToServer,
  type PracticeProgressSummary,
} from "@/lib/practice-progress";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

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

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  useEffect(() => {
    setProgress(getPracticeProgress());
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      void syncPracticeProgressToServer();
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      setSignedInEmail(user?.email ?? null);
      void syncPracticeProgressToServer(
        user
          ? {
              id: user.id,
              email: user.email ?? null,
              fullName:
                (user.user_metadata?.full_name as string | undefined) ?? null,
            }
          : undefined
      );
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const user = session?.user;
        setSignedInEmail(user?.email ?? null);
        void syncPracticeProgressToServer(
          user
            ? {
                id: user.id,
                email: user.email ?? null,
                fullName:
                  (user.user_metadata?.full_name as string | undefined) ?? null,
              }
            : undefined
        );
      }
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <>
    <div className="rounded-3xl border border-[#06B6D4]/40 bg-white/10 p-5 sm:p-6 text-white backdrop-blur-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
            Your Overall Lab Progress
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-white">
            {progress.overallPercent}% Complete
            {progress.overallPercent >= 80
              ? " — Certificate Unlocked!"
              : " (Reach 80% to earn your skill-verified certificate)"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {signedInEmail ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 font-mono text-[11px] font-semibold text-white">
              <UserCheck className="h-3.5 w-3.5 text-[#34D399]" />
              {signedInEmail}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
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

      {/* Progress Bar */}
      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] via-[#22D3EE] to-[#10B981] transition-all duration-500"
          style={{ width: `${progress.overallPercent}%` }}
        />
      </div>

      {/* Breakdown Pills */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5 text-xs">
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <p className="text-[10px] text-slate-300">ShopKori Bugs</p>
          <p className="font-mono font-bold text-white">
            {progress.shopkoriDone}/{PRACTICE_TOTALS.shopkori}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <p className="text-[10px] text-slate-300">EP/BVA &amp; HTTP</p>
          <p className="font-mono font-bold text-white">
            {progress.drillsDone}/{PRACTICE_TOTALS.drills}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <p className="text-[10px] text-slate-300">API Playground</p>
          <p className="font-mono font-bold text-white">
            {progress.apiDone}/{PRACTICE_TOTALS.api}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <p className="text-[10px] text-slate-300">SQLite Lab</p>
          <p className="font-mono font-bold text-white">
            {progress.sqlDone}/{PRACTICE_TOTALS.sql}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 sm:col-span-1">
          <p className="text-[10px] text-slate-300">Python SQA</p>
          <p className="font-mono font-bold text-white">
            {progress.pythonDone}/{PRACTICE_TOTALS.python}
          </p>
        </div>
      </div>
    </div>
    <AuthModal
      open={authModalOpen}
      onClose={() => setAuthModalOpen(false)}
      redirectPath="/practice"
    />
    </>
  );
}
