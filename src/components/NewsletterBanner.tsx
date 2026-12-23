"use client";

import { useState, type FormEvent } from "react";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";

export function NewsletterBanner({ source = "blog-post" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Subscription failed.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Subscribed!");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="rounded-2xl border border-[#6366F1]/30 bg-gradient-to-br from-[#111827] via-[#111827] to-[#1E1B4B]/50 p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#818CF8]">
            <Mail className="h-3.5 w-3.5" />
            Subscribe to Bug to Release
          </div>
          <h3 className="text-lg font-bold text-white">
            Get Weekly SQA Playbooks & Release Checklists
          </h3>
          <p className="text-sm text-gray-400">
            Actionable DevTools, Postman, and test automation notes — zero
            fluff.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[320px] sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#6366F1] focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6D28D9] disabled:opacity-60"
          >
            {status === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Join Free"
            )}
          </button>
        </form>
      </div>

      {message && (
        <p
          className={`mt-3 flex items-center gap-1.5 text-xs ${
            status === "success" ? "text-[#10B981]" : "text-rose-400"
          }`}
        >
          {status === "success" && <CheckCircle2 className="h-3.5 w-3.5" />}
          {message}
        </p>
      )}
    </div>
  );
}

