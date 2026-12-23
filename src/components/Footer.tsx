"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { LinkedInIcon } from "@/components/SocialIcons";
import { SITE_CONFIG } from "@/lib/config";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe.");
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
    <footer className="relative border-t border-[#BAE6FD] bg-gradient-to-br from-[#F0F9FF] via-white to-[#FEFCE8]">
      {/* Top colorful accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#FACC15]" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Bio */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="h-10 w-10 overflow-hidden rounded-xl border border-[#38BDF8] bg-[#E0F2FE] p-0.5 shadow-xs">
                <img
                  src="/logo.png"
                  alt="Bug to Release"
                  className="h-full w-full object-contain rounded-lg"
                />
              </div>
              <span className="font-mono text-base font-bold text-[#0F172A]">
                <span className="text-[#0284C7]">&lt;</span> Bug to Release{" "}
                <span className="text-[#15803D]">/&gt;</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#334155]">
              {SITE_CONFIG.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={SITE_CONFIG.author.linkedinNewsletterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#38BDF8] bg-[#E0F2FE] px-3.5 py-2 text-xs font-semibold text-[#0369A1] shadow-xs transition hover:bg-[#BAE6FD]"
              >
                <LinkedInIcon className="h-3.5 w-3.5 text-[#0284C7]" />
                LinkedIn Newsletter
              </a>
              <a
                href={SITE_CONFIG.author.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-3.5 py-2 text-xs font-semibold text-[#15803D] shadow-xs transition hover:brightness-95"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#15803D]" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link
                  href="/"
                  className="text-[#334155] transition hover:text-[#0284C7]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/ebooks"
                  className="text-[#334155] transition hover:text-[#0284C7]"
                >
                  SQA E-Book Series
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-[#334155] transition hover:text-[#0284C7]"
                >
                  Engineering &amp; QA Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/#free-vault"
                  className="text-[#334155] transition hover:text-[#0284C7]"
                >
                  Free QA Vault (PDF)
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#334155] transition hover:text-[#0284C7]"
                >
                  Main QA Portfolio
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-6 shadow-sm">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0369A1]">
                <Sparkles className="h-3 w-3" />
                Weekly QA Insights
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-base font-bold text-[#0F172A]">
                <Mail className="h-4 w-4 text-[#0284C7]" />
                Subscribe to Bug to Release
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#713F12]">
                Receive practical test design teardowns, Postman tips, and
                mobile QA checklists straight to your inbox.
              </p>

              <form
                onSubmit={handleSubscribe}
                className="mt-4 flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-label="Email address"
                  className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#0369A1] hover:to-[#0284C7] disabled:opacity-60"
                >
                  {status === "loading" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Subscribe"
                  )}
                </button>
              </form>

              {message && (
                <p
                  className={`mt-2.5 flex items-center gap-1.5 text-xs font-medium ${
                    status === "success" ? "text-[#15803D]" : "text-rose-600"
                  }`}
                >
                  {status === "success" && (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#BAE6FD] pt-8 text-xs text-[#64748B] sm:flex-row">
          <p className="font-medium text-[#334155]">
            © 2026 Bug to Release. All rights reserved.
          </p>
          <p className="font-mono text-[#0369A1]">
            Built for SQA Engineers • Ship with Confidence
          </p>
        </div>
      </div>
    </footer>
  );
}
