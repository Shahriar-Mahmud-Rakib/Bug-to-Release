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
      <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#10B981]/20">
          <CheckCircle2 className="h-6 w-6 text-[#10B981]" />
        </div>
        <div>
          <h4 className="text-lg font-bold text-white">
            Checklist Unlocked!
          </h4>
          <p className="mt-1 text-sm text-gray-300">
            Click below to download your PDF copy immediately.
          </p>
        </div>
        <a
          href={downloadUrl}
          download="50-real-world-qa-devtools-checklist.pdf"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#10B981] px-5 py-3 text-sm font-semibold text-[#062218] transition hover:brightness-110"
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
          className="rounded-lg border border-[#1F2937] bg-[#0B0F19] px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-[#6366F1] focus:outline-none"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className="rounded-lg border border-[#1F2937] bg-[#0B0F19] px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-[#6366F1] focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:brightness-110 disabled:opacity-60"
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
      <p className="text-center text-xs text-gray-500">
        Instant PDF download. Unsubscribe anytime.
      </p>
    </form>
  );
}

