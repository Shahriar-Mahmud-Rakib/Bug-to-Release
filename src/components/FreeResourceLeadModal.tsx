"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import type { FreeResourceItem } from "@/lib/catalog";
import { isValidEmail } from "@/lib/validation";

const STORAGE_KEY = "btr_vault_lead";

interface SavedLead {
  name: string;
  email: string;
}

interface FreeResourceLeadModalProps {
  resource: FreeResourceItem | null;
  onClose: () => void;
}

import type { FreeCategory } from "@/components/FreeBookCoverCard";

export function getFreeResourceCategory(item: FreeResourceItem): FreeCategory {
  if (
    item.category === "Interview Prep" ||
    item.category === "Checklists" ||
    item.category === "API & DevTools" ||
    item.category === "QA Guide"
  ) {
    return item.category;
  }
  const hay = `${item.title} ${item.subtitle} ${item.fileName}`.toLowerCase();
  if (hay.includes("interview") || hay.includes("q&a")) {
    return "Interview Prep";
  }
  if (hay.includes("checklist")) {
    return "Checklists";
  }
  if (
    hay.includes("api") ||
    hay.includes("postman") ||
    hay.includes("devtools") ||
    hay.includes("sql")
  ) {
    return "API & DevTools";
  }
  if (hay.includes("guide") || hay.includes("playbook")) {
    return "QA Guide";
  }
  return "Checklists";
}

function triggerPdfDownload(url: string, fileName: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function FreeResourceLeadModal({
  resource,
  onClose,
}: FreeResourceLeadModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [savedLead, setSavedLead] = useState<SavedLead | null>(null);
  const [useDifferentEmail, setUseDifferentEmail] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resource) return;
    queueMicrotask(() => {
      setStatus("idle");
      setError("");
      setDownloadUrl("");
      setUseDifferentEmail(false);
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SavedLead>;
          if (parsed.email && isValidEmail(parsed.email)) {
            const lead = {
              name: (parsed.name || "").trim(),
              email: parsed.email.trim().toLowerCase(),
            };
            setSavedLead(lead);
            setName(lead.name);
            setEmail(lead.email);
            return;
          }
        }
      } catch {
        // ignore localStorage errors
      }
      setSavedLead(null);
    });
  }, [resource]);

  if (!resource) return null;

  async function submitLead(leadName: string, leadEmail: string) {
    if (!resource) return;
    if (!isValidEmail(leadEmail)) {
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
          name: leadName.trim(),
          email: leadEmail.trim().toLowerCase(),
          resourceName: resource.title,
          website,
        }),
      });
      const data = (await res.json()) as {
        downloadUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Could not unlock resource.");
        return;
      }

      const finalUrl = data.downloadUrl || resource.downloadUrl;
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            name: leadName.trim(),
            email: leadEmail.trim().toLowerCase(),
          })
        );
      } catch {
        // ignore storage quota errors
      }

      setSavedLead({
        name: leadName.trim(),
        email: leadEmail.trim().toLowerCase(),
      });
      setDownloadUrl(finalUrl);
      setStatus("success");
      triggerPdfDownload(finalUrl, resource.fileName);

      // Track every Free Vault PDF download in real time
      void fetch("/api/vault/track-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: resource.id,
          resourceTitle: resource.title,
          userEmail: leadEmail.trim().toLowerCase() || "guest",
          userName: leadName.trim() || "Guest",
        }),
      }).catch(() => {});
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    await submitLead(name, email);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="free-vault-modal-title"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#0F172A] px-5 py-4 text-white">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
            Free QA Vault
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0369A1]">
              {getFreeResourceCategory(resource)}
            </span>
            <h3
              id="free-vault-modal-title"
              className="mt-2 text-xl font-extrabold text-[#0F172A]"
            >
              {resource.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              {resource.subtitle}
            </p>
          </div>

          {status === "success" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] p-5 text-center space-y-3">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#15803D] shadow-xs">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-[#0F172A]">
                    Your PDF Download Started!
                  </h4>
                  <p className="mt-1 text-xs text-[#334155]">
                    If it didn&apos;t start automatically, click the button below.
                  </p>
                </div>
                <a
                  href={downloadUrl || resource.downloadUrl}
                  download={resource.fileName}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-xs font-bold text-white transition hover:brightness-110"
                >
                  <Download className="h-4 w-4" />
                  Download {resource.fileName}
                </a>
              </div>

              {/* Subtle What's Next Upsell Bridge */}
              <div className="rounded-2xl border border-[#BAE6FD] bg-gradient-to-r from-[#F0F9FF] to-[#FEFCE8] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">
                      <Sparkles className="h-3 w-3" />
                      What&apos;s Next?
                    </span>
                    <p className="text-sm font-extrabold text-[#0F172A]">
                      The First Bug (Book 01 — ৳199)
                    </p>
                    <p className="text-xs text-[#475569]">
                      Master STLC, EP/BVA, DevTools, Postman API &amp; SQL in a
                      114-page Bangla field manual + 10 daily AI Mentor checks.
                    </p>
                  </div>
                  <BookOpen className="h-6 w-6 shrink-0 text-[#0284C7]" />
                </div>
                <div className="mt-3">
                  <Link
                    href="/ebooks"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0284C7]"
                  >
                    Explore Book 01 (৳199)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : savedLead && !useDifferentEmail ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 space-y-2">
                <p className="text-xs font-bold text-[#0369A1]">
                  Welcome back{savedLead.name ? `, ${savedLead.name}` : ""}!
                </p>
                <p className="text-xs text-[#334155]">
                  Unlocked with{" "}
                  <span className="font-mono font-semibold text-[#0F172A]">
                    {savedLead.email}
                  </span>{" "}
                  — enjoy 1-click instant download.
                </p>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={status === "loading"}
                onClick={() => submitLead(savedLead.name, savedLead.email)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Preparing Download...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    1-Click Instant Download (PDF)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setUseDifferentEmail(true)}
                className="w-full text-center text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:underline"
              >
                Use a different name or email
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-3.5">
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
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Shahriar Mahmud"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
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
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Unlocking PDF...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Unlock &amp; Download Free PDF
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-[#64748B]">
                Instant download. Zero spam — unsubscribe anytime.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

