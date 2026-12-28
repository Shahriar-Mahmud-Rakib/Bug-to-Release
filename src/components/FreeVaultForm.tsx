"use client";

import { useState, type FormEvent } from "react";
import { Download, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { isValidEmail } from "@/lib/validation";

interface FreeVaultFormProps {
  resourceTitle?: string;
  downloadPath?: string;
  fileName?: string;
  onUnlocked?: () => void;
}

export function FreeVaultForm({
  resourceTitle = SITE_CONFIG.leadMagnet.title,
  downloadPath = SITE_CONFIG.leadMagnet.downloadPath,
  fileName = "Mobile_App_Testing_Checklist.pdf",
  onUnlocked,
}: FreeVaultFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          resourceName: resourceTitle,
          website,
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
      setDownloadUrl(data.downloadUrl || downloadPath);
      onUnlocked?.();
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white">
          <CheckCircle2 className="h-6 w-6 text-[#15803D]" />
        </div>
        <div>
          <h4 className="text-lg font-bold text-[#0F172A]">
            Checklist Unlocked!
          </h4>
          <p className="mt-1 text-sm text-[#334155]">
            Click below to download your PDF copy immediately.
          </p>
        </div>
        <a
          href={downloadUrl}
          download={fileName}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803D] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <Download className="h-4 w-4" />
          Download Now (PDF)
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          aria-label="Your name"
          className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1] disabled:opacity-60"
      >
        {status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Download Free Checklist Now
          </>
        )}
      </button>
      <p className="text-center text-xs text-[#64748B]">
        Instant PDF download. Unsubscribe anytime.
      </p>
    </form>
  );
}
