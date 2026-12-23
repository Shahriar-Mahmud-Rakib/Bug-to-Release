"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  Loader2,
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
    <footer className="bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Brand & Bio */}
          <div className="lg:col-span-4 space-y-2.5">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-8 w-8 overflow-hidden rounded-lg bg-white p-0.5 shadow-xs">
                <img
                  src="/logo.png"
                  alt="Bug to Release"
                  className="h-full w-full object-contain rounded-md"
                />
              </div>
              <span className="font-mono text-sm font-bold text-white sm:text-base">
                <span className="text-[#FEF08A]">&lt;</span> Bug to Release{" "}
                <span className="text-[#A7F3D0]">/&gt;</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-sky-50">
              {SITE_CONFIG.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <a
                href={SITE_CONFIG.author.linkedinNewsletterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#0369A1]"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
                LinkedIn
              </a>
              <a
                href={SITE_CONFIG.author.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#FEF08A] hover:text-[#0F172A] hover:border-[#FEF08A]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-2">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#FEF08A]">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-medium lg:grid-cols-1">
              <li>
                <Link
                  href="/"
                  className="text-sky-50 transition hover:text-[#FEF08A]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/ebooks"
                  className="text-sky-50 transition hover:text-[#FEF08A]"
                >
                  SQA E-Book Series
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-sky-50 transition hover:text-[#FEF08A]"
                >
                  Engineering &amp; QA Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/#free-vault"
                  className="text-sky-50 transition hover:text-[#FEF08A]"
                >
                  Free QA Vault (PDF)
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-50 transition hover:text-[#FEF08A]"
                >
                  Main QA Portfolio
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Compact Newsletter Box */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#FACC15] bg-[#FEFCE8] p-4 shadow-md">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Mail className="h-4 w-4 text-[#0284C7]" />
                Subscribe to Bug to Release
              </div>
              <p className="mt-1 text-xs text-[#713F12]">
                Weekly SQA teardowns, Postman tips &amp; mobile QA checklists.
              </p>

              <form
                onSubmit={handleSubscribe}
                className="mt-3 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-label="Email address"
                  className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0369A1] disabled:opacity-60"
                >
                  {status === "loading" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    "Subscribe"
                  )}
                </button>
              </form>

              {message && (
                <p
                  className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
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

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-white/20 pt-4 text-xs text-sky-100 sm:flex-row">
          <p className="font-medium text-white">
            © 2026 Bug to Release. All rights reserved.
          </p>
          <p className="font-mono text-[#FEF08A]">
            Built for SQA Engineers • Ship with Confidence
          </p>
        </div>
      </div>
    </footer>
  );
}
