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
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Bio */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="h-9 w-9 overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5">
                <img
                  src="/logo.png"
                  alt="Bug to Release"
                  className="h-full w-full object-contain rounded-md"
                />
              </div>
              <span className="font-mono text-base font-bold text-slate-900">
                <span className="text-[#4F46E5]">&lt;</span> Bug to Release{" "}
                <span className="text-[#059669]">/&gt;</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600">
              {SITE_CONFIG.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={SITE_CONFIG.author.linkedinNewsletterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-[#4F46E5] hover:text-[#4F46E5]"
              >
                <LinkedInIcon className="h-3.5 w-3.5 text-[#0A66C2]" />
                LinkedIn
              </a>
              <a
                href={SITE_CONFIG.author.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-[#059669] hover:text-[#059669]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#059669]" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-slate-600 transition hover:text-slate-900"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/ebooks"
                  className="text-slate-600 transition hover:text-slate-900"
                >
                  SQA E-Book Series
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-slate-600 transition hover:text-slate-900"
                >
                  Engineering &amp; QA Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/#free-vault"
                  className="text-slate-600 transition hover:text-slate-900"
                >
                  Free QA Vault (PDF)
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-600 transition hover:text-slate-900"
                >
                  Author Portfolio
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Mail className="h-4 w-4 text-[#4F46E5]" />
                Subscribe to the Bug to Release Newsletter
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Join QA engineers &amp; BAs receiving weekly test design
                teardowns, Postman tips, and release checklists.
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
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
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
                  className={`mt-2.5 flex items-center gap-1.5 text-xs ${
                    status === "success" ? "text-[#059669]" : "text-rose-600"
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

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 Bug to Release. All rights reserved.</p>
          <p className="font-mono text-slate-500">
            Built for SQA Engineers • Ship with Confidence
          </p>
        </div>
      </div>
    </footer>
  );
}
