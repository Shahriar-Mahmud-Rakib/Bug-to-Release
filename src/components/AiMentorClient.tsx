"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

type AiMode = "grader" | "tutor";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  mode: AiMode;
  content: string;
}

interface QuotaState {
  used: number;
  limit: number;
  remaining: number;
  isVerifiedBuyer: boolean;
}

const EMAIL_STORAGE_KEY = "btr_ai_mentor_email";
const REF_STORAGE_KEY = "btr_ai_mentor_ref";
const BYOK_STORAGE_KEY = "btr_user_ai_key";

const STARTER_PROMPTS: Record<AiMode, Array<{ label: string; prompt: string }>> = {
  grader: [
    {
      label: "Grade ShopKori SAVE10 Bug Report",
      prompt: `Title: Coupon SAVE10 gives more than 200 BDT discount on large orders
Steps:
1. Add 3 items of 1000 BDT (Subtotal = 3000 BDT)
2. Apply coupon SAVE10
Expected: Discount should be capped at 200 BDT (REQ-05)
Actual: Discount applied is 300 BDT`,
    },
    {
      label: "Grade Login Lockout Test Cases",
      prompt: `Test Cases for ShopKori Login (REQ-01):
TC-01: Valid email + password -> Login success
TC-02: Wrong password 3 times -> Account locked`,
    },
  ],
  tutor: [
    {
      label: "BVA & EP (ShopKori Cart 1–10)",
      prompt:
        "ShopKori Cart quantity 1–10 এর জন্য Equivalence Partitioning (EP) এবং 6-Point Boundary Value Analysis (BVA) উদাহরণসহ বাংলায় বুঝিয়ে বলো।",
    },
    {
      label: "HTTP 401 vs 403 Difference",
      prompt:
        "API টেস্টিংয়ে HTTP 401 Unauthorized আর 403 Forbidden (IDOR) এর মধ্যে পার্থক্য কী? ShopKori উদাহরণ দিয়ে বলো।",
    },
    {
      label: "Chrome DevTools 5 Must-Checks",
      prompt:
        "একটি ওয়েবসাইট রিলিজের আগে Chrome DevTools-এর Console ও Network ট্যাবে কোন ৫টি জিনিস অবশ্যই চেক করতে হবে?",
    },
    {
      label: "5 Negative Cases for Coupon",
      prompt:
        "ShopKori SAVE10 কুপনের (10% off, max ৳200, min order ৳1000) জন্য ৫টি Negative Test Case লিখে দাও।",
    },
  ],
};

const FOLLOWUP_CHIPS = [
  "Give me 5 negative test cases for this",
  "Rewrite as a Jira bug report",
  "What boundary values should I test?",
  "বাংলায় সহজ করে বুঝিয়ে বলো",
];

function createSessionId(): string {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return (
          <p key={idx} className="whitespace-pre-wrap break-words">
            {parts.map((part, pIdx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={pIdx} className="font-bold text-[#0F172A]">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("`") && part.endsWith("`")) {
                return (
                  <code
                    key={pIdx}
                    className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-xs text-[#0369A1]"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <span key={pIdx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export function AiMentorClient() {
  const [mode, setMode] = useState<AiMode>("tutor");
  const [email, setEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [orderRefInput, setOrderRefInput] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [claudeToast, setClaudeToast] = useState(false);

  const [quota, setQuota] = useState<QuotaState>({
    used: 0,
    limit: 5,
    remaining: 5,
    isVerifiedBuyer: false,
  });

  const [showByokDrawer, setShowByokDrawer] = useState(false);
  const [byokKey, setByokKey] = useState("");
  const [byokDraft, setByokDraft] = useState("");

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);

  const loadAccountSession = useCallback(
    async (targetEmail: string, targetRef = "", targetSessionId = "") => {
      const cleanEmail = targetEmail.trim().toLowerCase();
      if (!cleanEmail) return;

      const qs = new URLSearchParams({ email: cleanEmail });
      if (targetRef.trim()) qs.set("ref", targetRef.trim());
      if (targetSessionId.trim()) qs.set("sessionId", targetSessionId.trim());

      try {
        const res = await fetch(`/api/ai-mentor?${qs.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          authenticated: boolean;
          email?: string;
          used: number;
          limit: number;
          remaining: number;
          isVerifiedBuyer: boolean;
          sessionId: string;
          messages: Array<{
            id?: string;
            role: "user" | "assistant";
            mode: AiMode;
            content: string;
          }>;
        };

        if (data.authenticated) {
          setEmail(cleanEmail);
          setIsUnlocked(true);
          setQuota({
            used: data.used,
            limit: data.limit,
            remaining: data.remaining,
            isVerifiedBuyer: data.isVerifiedBuyer,
          });
          if (data.sessionId && data.messages.length > 0) {
            setSessionId(data.sessionId);
            setMessages(
              data.messages.map((m, i) => ({
                id: m.id || `hist-${i}`,
                role: m.role,
                mode: m.mode || "tutor",
                content: m.content,
              }))
            );
          }
        }
      } catch {
        // ignore
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    async function init() {
      const savedByok = window.localStorage.getItem(BYOK_STORAGE_KEY) || "";
      if (savedByok && active) {
        setByokKey(savedByok);
        setByokDraft(savedByok);
      }

      const savedRef = window.localStorage.getItem(REF_STORAGE_KEY) || "";
      if (savedRef && active) setOrderRefInput(savedRef);

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        const authEmail = data.session?.user?.email?.trim().toLowerCase();
        if (authEmail && active) {
          window.localStorage.setItem(EMAIL_STORAGE_KEY, authEmail);
          await loadAccountSession(authEmail, savedRef);
          return;
        }
      }

      let fallbackEmail =
        window.localStorage.getItem(EMAIL_STORAGE_KEY) || "";
      if (!fallbackEmail) {
        try {
          const practiceRaw = window.localStorage.getItem("btr_practice_user");
          if (practiceRaw) {
            const parsed = JSON.parse(practiceRaw) as { email?: string };
            if (parsed.email) fallbackEmail = parsed.email;
          }
        } catch {
          // ignore
        }
      }
      if (!fallbackEmail) {
        try {
          const vaultRaw = window.localStorage.getItem("btr_free_vault_lead");
          if (vaultRaw) {
            const parsed = JSON.parse(vaultRaw) as { email?: string };
            if (parsed.email) fallbackEmail = parsed.email;
          }
        } catch {
          // ignore
        }
      }

      if (fallbackEmail.trim() && active) {
        setEmailInput(fallbackEmail.trim());
        await loadAccountSession(fallbackEmail.trim(), savedRef);
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [loadAccountSession]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleUnlockEmail(e: FormEvent) {
    e.preventDefault();
    setUnlockError("");
    const clean = emailInput.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      setUnlockError("Please enter a valid email address.");
      return;
    }

    setUnlocking(true);
    window.localStorage.setItem(EMAIL_STORAGE_KEY, clean);
    if (orderRefInput.trim()) {
      window.localStorage.setItem(REF_STORAGE_KEY, orderRefInput.trim());
    }
    await loadAccountSession(clean, orderRefInput.trim());
    setUnlocking(false);
  }

  function handleSignOutEmail() {
    window.localStorage.removeItem(EMAIL_STORAGE_KEY);
    window.localStorage.removeItem(REF_STORAGE_KEY);
    setEmail("");
    setEmailInput("");
    setOrderRefInput("");
    setIsUnlocked(false);
    setMessages([]);
    setSessionId(createSessionId());
    setQuota({ used: 0, limit: 5, remaining: 5, isVerifiedBuyer: false });
  }

  function handleNewChat() {
    setSessionId(createSessionId());
    setMessages([]);
    setError("");
  }

  function handleSaveByok(e: FormEvent) {
    e.preventDefault();
    const trimmed = byokDraft.trim();
    if (!trimmed) return;
    window.localStorage.setItem(BYOK_STORAGE_KEY, trimmed);
    setByokKey(trimmed);
    setShowByokDrawer(false);
  }

  function handleClearByok() {
    window.localStorage.removeItem(BYOK_STORAGE_KEY);
    setByokKey("");
    setByokDraft("");
  }

  async function sendMessage(textToSend?: string) {
    const content = (textToSend ?? input).trim();
    if (!content || loading || !email) return;

    const activeSessionId = sessionId || createSessionId();
    if (!sessionId) setSessionId(activeSessionId);

    setError("");
    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgCounterRef.current}`,
      role: "user",
      mode,
      content,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (byokKey.trim()) {
        headers["x-user-ai-key"] = byokKey.trim();
      }

      const res = await fetch("/api/ai-mentor", {
        method: "POST",
        headers,
        body: JSON.stringify({
          email,
          ref: orderRefInput.trim() || undefined,
          mode,
          message: content,
          sessionId: activeSessionId,
          history: messages.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        used?: number;
        limit?: number;
        remaining?: number;
        isVerifiedBuyer?: boolean;
      };

      if (!res.ok || !data.reply) {
        setError(data.error || "Could not get a response right now.");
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

      msgCounterRef.current += 1;
      const assistantMsg: ChatMessage = {
        id: `a-${msgCounterRef.current}`,
        role: "assistant",
        mode,
        content: data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (typeof data.limit === "number") {
        setQuota({
          used: data.used ?? quota.used,
          limit: data.limit,
          remaining: data.remaining ?? quota.remaining,
          isVerifiedBuyer: Boolean(data.isVerifiedBuyer),
        });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  }

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  }

  function buildExternalSqaPrompt(): string {
    const lastUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === "user")?.content;
    const rawText =
      input.trim() ||
      lastUserMessage ||
      (mode === "grader"
        ? "Title: ShopKori SAVE10 coupon discount bug\nExpected: Max 200 BDT discount\nActual: Gives 300 BDT on 3000 BDT order"
        : "Explain Boundary Value Analysis (BVA) and Equivalence Partitioning (EP) with ShopKori Cart qty 1-10.");

    if (mode === "grader") {
      return `Act as a Senior SQA Lead (Bug to Release — ShopKori Playbook: REQ-01 3-fail login lockout, REQ-04 Cart qty 1-10, REQ-05 Coupon SAVE10 10% max 200 BDT on 1000+, REQ-06 Delivery 60/120/Free 2000+). Grade my Bug Report / Test Cases from 0-10 on Title clarity, Steps, Expected vs Actual, Severity/Priority, and Negative/Boundary coverage, then give 3 actionable improvements (reply in clear Bangla with English SQA terms):\n\n${rawText}`;
    }

    return `Act as the Bug to Release Book 01 SQA Mentor. Answer concisely in clear Bangla with English SQA technical terms (BVA, EP, Chrome DevTools, STLC, HTTP status codes) using ShopKori e-commerce examples where helpful:\n\n${rawText}`;
  }

  function handleOpenChatGpt() {
    const prompt = buildExternalSqaPrompt();
    window.open(
      `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function handleOpenClaude() {
    const prompt = buildExternalSqaPrompt();
    try {
      await navigator.clipboard.writeText(prompt);
      setClaudeToast(true);
      setTimeout(() => setClaudeToast(false), 3000);
    } catch {
      // ignore
    }
    window.open("https://claude.ai/new", "_blank", "noopener,noreferrer");
  }

  if (!isUnlocked) {
    return (
      <div className="flex h-full min-h-[70dvh] items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0369A1]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Practice Lab
          </Link>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0369A1]">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#0F172A]">
                Unlock SQA AI Chat Mentor
              </h1>
              <p className="text-xs text-[#475569]">
                5 free checks/day • 20/day for verified Book 01 buyers.
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlockEmail} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                Email Address <span className="text-rose-600">*</span>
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

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">
                Book 01 Order ID / TrxID (Optional — auto-detected)
              </label>
              <input
                type="text"
                value={orderRefInput}
                onChange={(e) => setOrderRefInput(e.target.value)}
                placeholder="e.g., BTR-104 or TrxID"
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            {unlockError && (
              <p className="text-xs font-semibold text-rose-600">
                {unlockError}
              </p>
            )}

            <button
              type="submit"
              disabled={unlocking}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0284C7] disabled:opacity-60"
            >
              {unlocking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-[#22D3EE]" />
              )}
              Continue to AI Chat Mentor
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm lg:flex-row">
      {/* LEFT SIDEBAR — Controls, Mode, Quota, BYOK & Quick Starters */}
      <aside className="flex shrink-0 flex-col justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] p-3.5 lg:w-72 lg:border-b-0 lg:border-r lg:overflow-y-auto xl:w-80">
        <div className="space-y-3.5">
          {/* Top Nav + New Chat */}
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/practice"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Practice Lab
            </Link>
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0369A1] px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#0284C7]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Chat
            </button>
          </div>

          <div>
            <h1 className="text-base font-extrabold text-[#0F172A]">
              SQA AI Chat Mentor
            </h1>
            <p className="text-[11px] text-[#475569]">
              Bangla &amp; English QA Tutor + Grader
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-1 lg:grid-cols-1">
            <button
              type="button"
              onClick={() => setMode("tutor")}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition ${
                mode === "tutor"
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span>Ask SQA Tutor</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("grader")}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold transition ${
                mode === "grader"
                  ? "bg-[#0F172A] text-white"
                  : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Bug / Test Grader (0–10)</span>
            </button>
          </div>

          {/* Quota & Account Card */}
          <div className="rounded-xl border border-[#BAE6FD] bg-white p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {byokKey ? (
                  <Zap className="h-3.5 w-3.5 text-[#F59E0B]" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" />
                )}
                <span className="font-mono text-xs font-extrabold text-[#0F172A]">
                  {byokKey
                    ? "Unlimited (BYOK)"
                    : `Today: ${quota.remaining} / ${quota.limit} left`}
                </span>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  quota.isVerifiedBuyer
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-sky-100 text-sky-800"
                }`}
              >
                {quota.isVerifiedBuyer ? "PRO 20/day" : "Free 5/day"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2">
              <span className="inline-flex min-w-0 items-center gap-1 truncate font-mono text-[11px] font-semibold text-[#334155]">
                <CheckCircle2 className="h-3 w-3 shrink-0 text-[#10B981]" />
                <span className="truncate">{email}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOutEmail}
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#475569] hover:text-rose-700"
              >
                <LogOut className="h-3 w-3" />
                Switch
              </button>
            </div>
          </div>

          {/* BYOK Toggle + Inline Form */}
          <div>
            <button
              type="button"
              onClick={() => setShowByokDrawer((prev) => !prev)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-bold transition ${
                byokKey
                  ? "border-[#10B981] bg-[#ECFDF5] text-[#065F46]"
                  : "border-[#FDE68A] bg-[#FEFCE8] text-[#854D0E] hover:bg-[#FEF08A]"
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" />
              {byokKey
                ? "Unlimited Key Active (Edit)"
                : "Use Your Own Free API Key"}
            </button>

            {showByokDrawer && (
              <div className="mt-2 rounded-xl border border-[#FDE68A] bg-[#FEFCE8] p-2.5 space-y-2">
                <p className="flex items-center gap-1 text-[11px] font-bold text-[#0F172A]">
                  <KeyRound className="h-3 w-3 text-[#D97706]" />
                  Gemini / Groq Key (Browser-only)
                </p>
                <form onSubmit={handleSaveByok} className="space-y-1.5">
                  <input
                    type="password"
                    value={byokDraft}
                    onChange={(e) => setByokDraft(e.target.value)}
                    placeholder="AIza... or gsk_..."
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                  />
                  <div className="flex gap-1.5">
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-[#0F172A] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0284C7]"
                    >
                      Save Key
                    </button>
                    {byokKey && (
                      <button
                        type="button"
                        onClick={handleClearByok}
                        className="rounded-lg border border-rose-200 bg-white px-2 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Quick Starters in Sidebar (Desktop) */}
          <div className="hidden space-y-1.5 pt-1 lg:block">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#475569]">
              Quick Prompts
            </p>
            <div className="space-y-1.5">
              {STARTER_PROMPTS[mode].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => void sendMessage(item.prompt)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-2 text-left text-[11px] font-semibold text-[#0F172A] transition hover:border-[#38BDF8] hover:bg-[#F0F9FF]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT MAIN CHAT WORKSPACE — Single Scrollable Thread + Fixed Bottom Composer */}
      <section className="flex min-h-[60dvh] flex-1 flex-col bg-white lg:min-h-0">
        {/* Scrollable Messages Area */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0369A1]">
                <Bot className="h-6 w-6" />
              </div>
              <h2 className="mt-3 text-base font-extrabold text-[#0F172A]">
                {mode === "grader"
                  ? "Paste a Bug Report or Test Cases to Grade (0–10)"
                  : "Ask Anything About Manual QA, API, SQL or DevTools"}
              </h2>
              <p className="mt-1 max-w-md text-xs text-[#475569]">
                Ask in Bangla or English. Pick a prompt on the left or type your
                question below.
              </p>

              {/* Mobile-only Quick Starters */}
              <div className="mt-4 grid w-full max-w-md grid-cols-1 gap-2 lg:hidden">
                {STARTER_PROMPTS[mode].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => void sendMessage(item.prompt)}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-left text-xs font-semibold text-[#0369A1]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#22D3EE]">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={`relative max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${
                        isUser
                          ? "bg-[#0F172A] text-white"
                          : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                          {msg.content}
                        </p>
                      ) : (
                        <>
                          {renderFormattedText(msg.content)}
                          <div className="mt-2 flex justify-end border-t border-[#E2E8F0]/70 pt-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(msg.id, msg.content)
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] hover:text-[#0369A1]"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#10B981]" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#22D3EE]">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#475569]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7]" />
                    AI Mentor is thinking...
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Bottom Docked Area: Follow-up Chips + Error + Composer */}
        <div className="shrink-0 border-t border-[#E2E8F0] bg-white">
          {messages.length > 0 && !loading && (
            <div className="flex flex-wrap gap-1.5 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2">
              {FOLLOWUP_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendMessage(chip)}
                  className="rounded-full border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0369A1]"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {(error || (quota.remaining === 0 && !byokKey)) && (
            <div className="border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 space-y-2">
              <p className="font-semibold">
                {error ||
                  "আজকের ফ্রি AI কোটা শেষ হয়ে গেছে। আগামীকাল আবার ফ্রি চেক করতে পারবেন — অথবা নিচের Unlimited Free AI দিয়ে এখনই চালিয়ে যান!"}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenChatGpt}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Continue in ChatGPT (Free)
                </button>
                <button
                  type="button"
                  onClick={() => void handleOpenClaude()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Ask in Claude (Free)
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-3 sm:px-4 sm:py-3 space-y-2"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  mode === "grader"
                    ? "Paste your Bug Report or Test Cases (Enter to send)..."
                    : "Ask a follow-up question in Bangla or English (Enter to send)..."
                }
                className="max-h-28 min-h-[44px] flex-1 resize-y rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white transition hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-[#475569]">
                  Unlimited External AI:
                </span>
                <button
                  type="button"
                  onClick={handleOpenChatGpt}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <ExternalLink className="h-3 w-3 text-emerald-600" />
                  Continue in ChatGPT (Free)
                </button>
                <button
                  type="button"
                  onClick={() => void handleOpenClaude()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
                >
                  <ExternalLink className="h-3 w-3 text-amber-600" />
                  Ask in Claude (Free)
                </button>
              </div>
              {claudeToast && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  <Check className="h-3 w-3" />
                  Prompt copied! Paste in Claude
                </span>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
