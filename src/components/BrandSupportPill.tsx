"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Mail,
  MessageSquareText,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Clock,
  Copy,
  Check,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";

export function BrandSupportPill() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const supportEmail = SITE_CONFIG.author.email;
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    supportEmail
  )}&su=${encodeURIComponent("Bug to Release Support")}`;

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(supportEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="fixed bottom-3 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-3 sm:bottom-4 sm:right-4">
      {open && (
        <div className="w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl shadow-slate-900/20">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#0F172A] to-[#1E293B] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#06B6D4]/20 text-[#22D3EE]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-xs font-bold text-white">
                  Bug to Release Support
                </p>
                <p className="text-[11px] text-slate-300">
                  Quick answers &amp; order help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support popover"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              Back
            </button>
          </div>

          <div className="space-y-3 p-4 text-xs">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <p className="flex items-center gap-1.5 font-bold text-[#0F172A]">
                <Clock className="h-3.5 w-3.5 text-[#06B6D4]" />
                bKash / Rocket Verification
              </p>
              <p className="mt-1 leading-relaxed text-[#334155]">
                Orders are verified within 15–60 minutes and your PDF link is
                sent straight to your email.
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <p className="flex items-center gap-1.5 font-bold text-[#0F172A]">
                <HelpCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
                Need help with an order or TrxID?
              </p>
              <p className="mt-1 leading-relaxed text-[#334155]">
                Email our brand desk directly with your Transaction ID and we
                will resend your download link.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#1E293B] px-3.5 py-2.5 font-semibold text-white shadow-sm transition hover:from-[#0284C7] hover:to-[#06B6D4]"
              >
                <Mail className="h-3.5 w-3.5 text-[#22D3EE]" />
                Email {supportEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                title="Copy support email"
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-[11px] font-semibold">
              <Link
                href="/ebooks"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-[#0284C7] hover:underline"
              >
                Browse E-Books
                <ArrowRight className="h-3 w-3" />
              </Link>
              <Link
                href="/free-vault"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-[#15803D] hover:underline"
              >
                Free QA Checklist
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Brand Support"
        className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-[#06B6D4]/50 bg-[#0F172A] p-0 text-xs font-bold text-white shadow-lg shadow-slate-900/25 transition-all hover:-translate-y-0.5 hover:border-[#22D3EE] hover:bg-[#1E293B] sm:h-auto sm:w-auto sm:px-3.5 sm:py-2"
      >
        <span className="hidden h-2 w-2 animate-pulse rounded-full bg-[#10B981] sm:inline-block" />
        <MessageSquareText className="h-4 w-4 text-[#22D3EE]" />
        <span className="hidden sm:inline">Brand Support</span>
      </button>
    </div>
  );
}
