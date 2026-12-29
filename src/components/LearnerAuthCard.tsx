"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, Mail } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

interface LearnerAuthCardProps {
  redirectPath?: string;
  onSuccess?: () => void;
  compact?: boolean;
}

export function LearnerAuthCard({
  redirectPath = "/practice?tab=track",
  onSuccess,
  compact = false,
}: LearnerAuthCardProps) {
  const [authMode, setAuthMode] = useState<"password" | "magic">("password");
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function handleGoogleLogin() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErr("Supabase Auth is not configured.");
      return;
    }
    setErr("");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${redirectPath}`,
      },
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErr("Supabase Auth is not configured.");
      return;
    }

    setErr("");
    setMsg("");
    setSubmitting(true);

    try {
      if (authMode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}${redirectPath}`,
          },
        });
        if (error) {
          setErr(error.message);
        } else {
          setMsg("Magic login link sent! Check your inbox to continue.");
        }
      } else if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${redirectPath}`,
            data: fullName.trim() ? { full_name: fullName.trim() } : undefined,
          },
        });
        if (error) {
          setErr(error.message);
        } else if (data.session) {
          onSuccess?.();
        } else {
          setMsg("Account created! Check your email to confirm, then sign in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErr(error.message);
        } else {
          onSuccess?.();
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white ${
        compact ? "p-5" : "p-6 shadow-md"
      } space-y-4`}
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
          <KeyRound className="h-3 w-3" />
          Free Learner Account
        </span>
        <h2 className="mt-2 text-lg font-extrabold text-[#0F172A]">
          {isSignUp ? "Create Free Account" : "Sign In to Save Progress"}
        </h2>
        <p className="mt-0.5 text-xs text-[#475569]">
          Track XP, streaks, and certificates across devices.
        </p>
      </div>

      {/* Prominent Continue with Google */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        className="flex min-h-[42px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:bg-[#F8FAFC]"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="relative flex items-center justify-center">
        <span className="h-px w-full bg-[#E2E8F0]" />
        <span className="bg-white px-2.5 font-mono text-[10px] font-semibold uppercase text-[#64748B]">
          or
        </span>
      </div>

      {/* Segmented Tab Switcher */}
      <div className="flex rounded-xl bg-[#F1F5F9] p-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setAuthMode("password");
            setErr("");
            setMsg("");
          }}
          className={`flex-1 rounded-lg py-1.5 transition ${
            authMode === "password"
              ? "bg-white text-[#0F172A] shadow-2xs"
              : "text-[#475569]"
          }`}
        >
          Email &amp; Password
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMode("magic");
            setErr("");
            setMsg("");
          }}
          className={`flex-1 rounded-lg py-1.5 transition ${
            authMode === "magic"
              ? "bg-white text-[#0F172A] shadow-2xs"
              : "text-[#475569]"
          }`}
        >
          Magic Link
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {authMode === "password" && isSignUp && (
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0F172A]">
              Full Name (Optional — for Certificate)
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Tanvir Ahmed"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-[#0F172A]">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
        )}

        {err && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {err}
          </p>
        )}
        {msg && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            {msg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          {authMode === "magic"
            ? "Send Magic Login Link"
            : isSignUp
            ? "Create Free Account"
            : "Sign In"}
        </button>

        {authMode === "password" && (
          <button
            type="button"
            onClick={() => {
              setIsSignUp((v) => !v);
              setErr("");
              setMsg("");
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
  );
}

