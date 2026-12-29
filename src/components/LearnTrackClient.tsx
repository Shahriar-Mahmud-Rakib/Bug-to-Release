"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Send,
  Sparkles,
  Trophy,
  Unlock,
  XCircle,
  Zap,
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import type { LearningDay } from "@/lib/learn-seed";
import type { UserLearningProgress } from "@/lib/learn-storage";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

interface LearnTrackClientProps {
  initialDays: LearningDay[];
}

interface EvalFeedback {
  passed: boolean;
  score: number;
  feedback_bn_en: string;
  tip: string;
}

function LessonRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[#334155]">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={i}
              className="pt-2 text-base font-extrabold text-[#0F172A]"
            >
              {trimmed.replace("### ", "")}
            </h3>
          );
        }
        if (trimmed.startsWith("> ")) {
          return (
            <div
              key={i}
              className="rounded-xl border-l-4 border-[#0284C7] bg-[#F0F9FF] px-4 py-2.5 text-xs font-medium text-[#0369A1]"
            >
              {trimmed.replace("> ", "").replace(/\*\*/g, "")}
            </div>
          );
        }
        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284C7]" />
              <span>{trimmed.replace(/^-\s*/, "").replace(/\*\*/g, "")}</span>
            </div>
          );
        }
        if (trimmed.startsWith("|")) {
          return (
            <div
              key={i}
              className="overflow-x-auto rounded bg-[#F8FAFC] px-3 py-1 font-mono text-xs text-[#0F172A]"
            >
              {trimmed}
            </div>
          );
        }
        return <p key={i}>{trimmed.replace(/\*\*/g, "")}</p>;
      })}
    </div>
  );
}

export function LearnTrackClient({ initialDays }: LearnTrackClientProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [days, setDays] = useState<LearningDay[]>(initialDays);
  const [progress, setProgress] = useState<UserLearningProgress | null>(null);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);

  // Auth form states
  const [authMode, setAuthMode] = useState<"magic" | "password">("password");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [authMsg, setAuthMsg] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Daily interactive states
  const [mcqSelected, setMcqSelected] = useState<number | null>(null);
  const [practicalAnswer, setPracticalAnswer] = useState("");
  const [submittingTask, setSubmittingTask] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [evalResult, setEvalResult] = useState<EvalFeedback | null>(null);
  const [justCompletedDay, setJustCompletedDay] = useState<number | null>(null);

  // Pro unlock states
  const [proEmail, setProEmail] = useState("");
  const [proOrderRef, setProOrderRef] = useState("");
  const [unlockingPro, setUnlockingPro] = useState(false);
  const [proError, setProError] = useState("");
  const [proSuccess, setProSuccess] = useState("");

  const fetchProgress = useCallback(async (accessToken: string) => {
    try {
      const res = await fetch("/api/learn/progress", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        days?: LearningDay[];
        progress?: UserLearningProgress | null;
      };
      if (data.days && data.days.length > 0) setDays(data.days);
      if (data.progress) {
        setProgress(data.progress);
        setSelectedDayNum(
          Math.min(
            data.progress.unlocked_day,
            (data.days || initialDays).length || 1
          )
        );
      }
    } catch {
      // ignore
    }
  }, [initialDays]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      if (data.session?.access_token) {
        void fetchProgress(data.session.access_token);
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        if (nextSession?.access_token) {
          void fetchProgress(nextSession.access_token);
        } else {
          setProgress(null);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [fetchProgress]);

  function handleSelectDay(dayNum: number) {
    setSelectedDayNum(dayNum);
    setMcqSelected(null);
    setPracticalAnswer("");
    setEvalResult(null);
    setTaskError("");
    setJustCompletedDay(null);
  }

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthErr("Supabase Auth is not configured.");
      return;
    }
    setAuthErr("");
    setAuthMsg("");
    setAuthSubmitting(true);

    try {
      if (authMode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: authEmail.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/learn`,
          },
        });
        if (error) setAuthErr(error.message);
        else
          setAuthMsg(
            "Magic login link sent! Check your email inbox and click the link to continue."
          );
      } else if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            emailRedirectTo: `${window.location.origin}/learn`,
          },
        });
        if (error) setAuthErr(error.message);
        else if (data.session) {
          setSession(data.session);
        } else {
          setAuthMsg(
            "Account created! Please check your email to confirm, or sign in."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) setAuthErr(error.message);
      }
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/learn`,
      },
    });
  }

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setProgress(null);
  }

  async function handleTaskSubmit(e: FormEvent) {
    e.preventDefault();
    if (!session?.access_token) return;
    setTaskError("");
    setEvalResult(null);

    if (mcqSelected === null) {
      setTaskError("Step 2: Please select an answer for the Quick Concept Check.");
      return;
    }
    if (practicalAnswer.trim().length < 15) {
      setTaskError("Step 3: Please write at least 15 characters for your practical answer.");
      return;
    }

    setSubmittingTask(true);
    try {
      const res = await fetch("/api/learn/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          dayNumber: selectedDayNum,
          mcqSelectedIndex: mcqSelected,
          practicalAnswer,
        }),
      });
      const data = (await res.json()) as {
        evaluation?: EvalFeedback;
        progress?: UserLearningProgress;
        error?: string;
      };
      if (!res.ok || !data.evaluation) {
        setTaskError(data.error || "Could not evaluate your task.");
        return;
      }
      setEvalResult(data.evaluation);
      if (data.progress) setProgress(data.progress);
      if (data.evaluation.passed) {
        setJustCompletedDay(selectedDayNum);
      }
    } catch {
      setTaskError("Network error while evaluating your task.");
    } finally {
      setSubmittingTask(false);
    }
  }

  async function handleUnlockPro(e: FormEvent) {
    e.preventDefault();
    if (!session?.access_token) return;
    setProError("");
    setProSuccess("");
    setUnlockingPro(true);

    try {
      const res = await fetch("/api/learn/unlock-pro", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          email: proEmail.trim(),
          orderRef: proOrderRef.trim(),
        }),
      });
      const data = (await res.json()) as {
        progress?: UserLearningProgress;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.progress) {
        setProError(data.error || "Could not verify Order ID.");
        return;
      }
      setProgress(data.progress);
      setProSuccess(data.message || "Pro Track unlocked!");
    } catch {
      setProError("Network error while verifying order.");
    } finally {
      setUnlockingPro(false);
    }
  }

  const activeDay =
    days.find((d) => d.day_number === selectedDayNum) ?? days[0];

  const isDayCompleted = (dayNum: number) =>
    progress?.completed_days.includes(dayNum) ?? false;
  const isDayUnlockedByProgress = (dayNum: number) =>
    dayNum <= (progress?.unlocked_day ?? 1);
  const needsProGate =
    activeDay &&
    (activeDay.is_pro || activeDay.day_number >= 6) &&
    !(progress?.is_pro_unlocked ?? false);

  return (
    <div className="space-y-8">
      {/* Top Track Banner */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#1E1B4B] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-3 py-1 font-mono text-xs font-bold text-[#38BDF8]">
              <Sparkles className="h-3.5 w-3.5" />
              30-Day SQA Mastery Track
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Learn SQA Step-by-Step with AI Feedback
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              5-minute Bangla + English micro-lessons, interactive concept
              checks, and AI-graded hands-on QA tasks. Days 1–5 are 100% free!
            </p>
          </div>

          {session && progress ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/15 px-4 py-2.5">
                <Flame className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="font-mono text-base font-extrabold leading-none text-white">
                    {progress.streak_count}
                  </p>
                  <p className="text-[10px] font-semibold text-amber-200">
                    Day Streak
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/15 px-4 py-2.5">
                <Zap className="h-5 w-5 text-cyan-300" />
                <div>
                  <p className="font-mono text-base font-extrabold leading-none text-white">
                    {progress.total_xp} XP
                  </p>
                  <p className="text-[10px] font-semibold text-cyan-200">
                    {progress.completed_days.length}/{days.length} Done
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {authLoading ? (
        <div className="flex items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-12">
          <Loader2 className="h-6 w-6 animate-spin text-[#0284C7]" />
        </div>
      ) : !session ? (
        /* AUTHENTICATION + ROADMAP PREVIEW */
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#BAE6FD] bg-white p-6 shadow-md sm:p-8 lg:col-span-5 space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 py-1 font-mono text-[11px] font-bold text-[#0369A1]">
                <KeyRound className="h-3.5 w-3.5" />
                Free Learner Account
              </span>
              <h2 className="mt-3 text-xl font-extrabold text-[#0F172A]">
                Sign In to Start Day 1
              </h2>
              <p className="mt-1 text-xs text-[#475569]">
                Your XP, streak, and unlocked days are saved to your personal
                account across devices.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:bg-[#F8FAFC]"
            >
              Continue with Google
            </button>

            <div className="relative flex items-center justify-center">
              <span className="h-px w-full bg-[#E2E8F0]" />
              <span className="bg-white px-3 font-mono text-[10px] font-semibold uppercase text-[#64748B]">
                or email
              </span>
            </div>

            <div className="flex rounded-xl bg-[#F1F5F9] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthMode("password")}
                className={`flex-1 rounded-lg py-2 transition ${
                  authMode === "password"
                    ? "bg-white text-[#0F172A] shadow-2xs"
                    : "text-[#475569]"
                }`}
              >
                Email &amp; Password
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("magic")}
                className={`flex-1 rounded-lg py-2 transition ${
                  authMode === "magic"
                    ? "bg-white text-[#0F172A] shadow-2xs"
                    : "text-[#475569]"
                }`}
              >
                Magic Link
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              {authMode === "password" && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              )}

              {authErr && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {authErr}
                </p>
              )}
              {authMsg && (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {authMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                {authSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                {authMode === "magic"
                  ? "Send Magic Login Link"
                  : isSignUp
                  ? "Create Free Account"
                  : "Sign In & Start Learning"}
              </button>

              {authMode === "password" && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp((v) => !v);
                    setAuthErr("");
                    setAuthMsg("");
                  }}
                  className="w-full text-center text-xs font-semibold text-[#0284C7] hover:underline"
                >
                  {isSignUp
                    ? "Already have an account? Sign In"
                    : "New learner? Create a free account"}
                </button>
              )}
            </form>
          </div>

          {/* Curriculum Preview */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              Curriculum Roadmap (Days 1–{days.length})
            </h2>
            <div className="space-y-2.5">
              {days.map((d) => (
                <div
                  key={d.day_number}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] font-mono text-xs font-extrabold text-[#0369A1]">
                      D{d.day_number}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0F172A]">
                        {d.title}
                      </p>
                      <p className="truncate text-xs text-[#475569]">
                        {d.category} • +{d.xp_reward} XP
                      </p>
                    </div>
                  </div>
                  {d.is_pro || d.day_number >= 6 ? (
                    <span className="shrink-0 rounded-full bg-[#FEF9C3] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#854D0E]">
                      PRO
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                      FREE
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* LOGGED-IN DUOLINGO-STYLE WORKSPACE */
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Sequential Day Roadmap */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between px-1 pb-1">
                <h2 className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
                  Your Roadmap
                </h2>
                <span className="font-mono text-[11px] font-bold text-[#0284C7]">
                  {progress?.is_pro_unlocked ? "PRO Unlocked" : "Free Tier"}
                </span>
              </div>

              <div className="space-y-2">
                {days.map((d) => {
                  const completed = isDayCompleted(d.day_number);
                  const unlocked = isDayUnlockedByProgress(d.day_number);
                  const active = selectedDayNum === d.day_number;
                  const isProDay = d.is_pro || d.day_number >= 6;

                  return (
                    <button
                      key={d.day_number}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => handleSelectDay(d.day_number)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition ${
                        active
                          ? "border-[#0284C7] bg-[#E0F2FE]/60 ring-2 ring-[#0284C7]/20"
                          : completed
                          ? "border-[#86EFAC] bg-[#ECFDF5]/60 hover:bg-[#DCFCE7]/70"
                          : unlocked
                          ? "border-[#CBD5E1] bg-white hover:border-[#38BDF8]"
                          : "cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC] opacity-65"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                            completed
                              ? "bg-[#10B981] text-white"
                              : active
                              ? "bg-[#0284C7] text-white"
                              : unlocked
                              ? "bg-[#E0F2FE] text-[#0369A1]"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {completed ? "✓" : `D${d.day_number}`}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0F172A]">
                            Day {d.day_number}: {d.title}
                          </p>
                          <p className="text-[10px] font-medium text-[#475569]">
                            {completed
                              ? "Completed"
                              : unlocked
                              ? "Unlocked"
                              : "Locked"}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {isProDay && (
                          <span className="rounded-full bg-[#FEF9C3] px-2 py-0.5 font-mono text-[9px] font-extrabold text-[#854D0E]">
                            PRO
                          </span>
                        )}
                        {!unlocked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* RIGHT: 3-Step Daily Learning Flow OR Pro Conversion Gate */}
          <div className="lg:col-span-8">
            {needsProGate ? (
              <div className="rounded-3xl border-2 border-[#F59E0B] bg-gradient-to-br from-[#FEFCE8] via-white to-[#F0F9FF] p-6 shadow-xl sm:p-8 space-y-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEF08A] text-[#713F12]">
                    <Lock className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B45309]">
                      Day {activeDay.day_number} • PRO Track
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                      Unlock Days 6–30 with &ldquo;The First Bug&rdquo;
                    </h2>
                    <p className="mt-1 text-sm text-[#334155]">
                      Days 1–5 are free for everyone. Already purchased{" "}
                      <strong>The First Bug (Book 01 — ৳199)</strong>? Enter
                      your verified Order Email and 6-digit Order ID below to
                      unlock the entire Pro Track instantly!
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleUnlockPro}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                        Order Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={proEmail}
                        onChange={(e) => setProEmail(e.target.value)}
                        placeholder="buyer@example.com"
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                        6-Digit Order ID or TrxID
                      </label>
                      <input
                        type="text"
                        required
                        value={proOrderRef}
                        onChange={(e) => setProOrderRef(e.target.value)}
                        placeholder="e.g., 496574"
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                  </div>

                  {proError && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {proError}
                    </p>
                  )}
                  {proSuccess && (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                      {proSuccess}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={unlockingPro}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0284C7] disabled:opacity-60"
                    >
                      {unlockingPro ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Unlock className="h-4 w-4" />
                      )}
                      Verify Order &amp; Unlock Pro
                    </button>

                    <Link
                      href="/ebooks"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 py-2.5 text-sm font-extrabold text-[#0F172A] shadow-md transition hover:brightness-105"
                    >
                      <BookOpen className="h-4 w-4" />
                      Get The First Bug (৳199) to Unlock All Days
                    </Link>
                  </div>
                </form>
              </div>
            ) : activeDay ? (
              <div className="space-y-6">
                {/* Active Day Header */}
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-bold text-[#0369A1]">
                      Day {activeDay.day_number} • {activeDay.category}
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-bold text-[#15803D]">
                      +{activeDay.xp_reward} XP Reward
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                    {activeDay.title}
                  </h2>
                  <p className="text-sm text-[#475569]">{activeDay.subtitle}</p>
                </div>

                {/* STEP 1: 5-Min Micro-Lesson */}
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0284C7] font-mono text-xs font-bold text-white">
                      1
                    </span>
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      5-Min Micro-Lesson
                    </h3>
                  </div>
                  <LessonRenderer content={activeDay.lesson_content} />
                </div>

                {/* STEP 2: Quick Concept Check (MCQ) */}
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6366F1] font-mono text-xs font-bold text-white">
                      2
                    </span>
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      Quick Concept Check (MCQ)
                    </h3>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {activeDay.mcq_question}
                  </p>
                  <div className="space-y-2.5">
                    {activeDay.mcq_options.map((opt, idx) => {
                      const picked = mcqSelected === idx;
                      const isCorrect = idx === activeDay.mcq_correct_index;
                      const showFeedback = mcqSelected !== null;

                      let btnStyle =
                        "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0284C7]";
                      if (showFeedback) {
                        if (picked && isCorrect) {
                          btnStyle =
                            "border-[#10B981] bg-[#ECFDF5] text-[#065F46]";
                        } else if (picked && !isCorrect) {
                          btnStyle =
                            "border-rose-400 bg-rose-50 text-rose-800";
                        } else if (isCorrect) {
                          btnStyle =
                            "border-[#10B981]/60 bg-[#ECFDF5]/60 text-[#065F46]";
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setMcqSelected(idx)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {showFeedback && picked && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                          )}
                          {showFeedback && picked && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {mcqSelected !== null && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs font-medium ${
                        mcqSelected === activeDay.mcq_correct_index
                          ? "border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]"
                          : "border-amber-200 bg-amber-50 text-amber-900"
                      }`}
                    >
                      {activeDay.mcq_explanation}
                    </div>
                  )}
                </div>

                {/* STEP 3: Hands-On Daily Practice Task (AI-Evaluated) */}
                <form
                  onSubmit={handleTaskSubmit}
                  className="rounded-3xl border border-[#BAE6FD] bg-gradient-to-br from-white to-[#F0F9FF]/60 p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#10B981] font-mono text-xs font-bold text-white">
                      3
                    </span>
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      Hands-On Daily Practice Task (AI-Evaluated)
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-sm font-medium text-[#0F172A]">
                    {activeDay.practical_prompt}
                  </div>

                  <textarea
                    rows={5}
                    value={practicalAnswer}
                    onChange={(e) => setPracticalAnswer(e.target.value)}
                    placeholder="Write your answer in Bangla or English..."
                    className="w-full rounded-2xl border border-[#CBD5E1] bg-white p-4 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                  />

                  {taskError && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                      {taskError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingTask}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
                  >
                    {submittingTask ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Evaluating with AI Mentor...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit &amp; Complete Day (+{activeDay.xp_reward} XP)
                      </>
                    )}
                  </button>

                  {evalResult && (
                    <div
                      className={`rounded-2xl border-2 p-5 space-y-3 ${
                        evalResult.passed
                          ? "border-[#10B981] bg-[#ECFDF5]"
                          : "border-amber-300 bg-amber-50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-base font-extrabold text-[#0F172A]">
                          {evalResult.passed ? (
                            <>
                              <Trophy className="h-5 w-5 text-[#10B981]" />
                              Day {justCompletedDay ?? activeDay.day_number}{" "}
                              Completed! Next Day Unlocked
                            </>
                          ) : (
                            <>
                              <Award className="h-5 w-5 text-amber-600" />
                              Needs Revision — Try Again!
                            </>
                          )}
                        </span>
                        <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-extrabold text-[#0F172A] shadow-2xs">
                          Score: {evalResult.score}/10
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#334155]">
                        {evalResult.feedback_bn_en}
                      </p>
                      <p className="rounded-xl bg-white/80 px-3 py-2 text-xs font-medium text-[#0369A1]">
                        <strong>Pro Tip:</strong> {evalResult.tip}
                      </p>

                      {evalResult.passed &&
                        days.some(
                          (d) => d.day_number === activeDay.day_number + 1
                        ) && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectDay(activeDay.day_number + 1)
                            }
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white transition hover:brightness-105"
                          >
                            Continue to Day {activeDay.day_number + 1}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                    </div>
                  )}
                </form>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

