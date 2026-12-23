"use client";

import { useState, type FormEvent } from "react";
import { Download, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export function FreeVaultForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          resourceName: SITE_CONFIG.leadMagnet.title,
        }),
      });
      const data = (await res.json()) as {
        downloadUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Could not unlock checklist.");
        return;
      }
      setStatus("success");
      setDownloadUrl(
        data.downloadUrl || SITE_CONFIG.leadMagnet.downloadPath
      );
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-6 w-6 text-[#059669]" />
        </div>
        <div>
          <h4 className="text-lg font-bold text-slate-900">
            Checklist Unlocked!
          </h4>
          <p className="mt-1 text-sm text-slate-600">
            Click below to download your PDF copy immediately.
          </p>
        </div>
        <a
          href={downloadUrl}
          download="50-real-world-qa-devtools-checklist.pdf"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#059669] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <Download className="h-4 w-4" />
          Download Checklist (PDF)
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          aria-label="Your name"
          className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#4F46E5]/20 transition hover:brightness-110 disabled:opacity-60"
      >
        {status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Send Me the Free QA Checklist (PDF)
          </>
        )}
      </button>
      <p className="text-center text-xs text-slate-500">
        Instant PDF download. Unsubscribe anytime.
      </p>
    </form>
  );
}
