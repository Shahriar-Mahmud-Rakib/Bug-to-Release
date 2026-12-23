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
import { LinkedInIcon, GitHubIcon } from "@/components/SocialIcons";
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
    <footer className="border-t border-[#1F2937] bg-[#080B13]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Bio */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="h-9 w-9 overflow-hidden rounded-lg border border-[#1F2937] bg-[#111827] p-0.5">
                <img
                  src="/logo.png"
                  alt="Bug to Release"
                  className="h-full w-full object-contain rounded-md"
                />
              </div>
              <span className="font-mono text-base font-bold text-white">
                <span className="text-[#818CF8]">&lt;</span> Bug to Release{" "}
                <span className="text-[#10B981]">/&gt;</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              {SITE_CONFIG.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={SITE_CONFIG.author.linkedinProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-1.5 text-xs text-gray-300 transition hover:border-[#6366F1] hover:text-white"
              >
                <LinkedInIcon className="h-3.5 w-3.5 text-[#818CF8]" />
                LinkedIn
              </a>
              <a
                href={SITE_CONFIG.author.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-1.5 text-xs text-gray-300 transition hover:border-[#6366F1] hover:text-white"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-gray-300" />
                GitHub
              </a>
              <a
                href={SITE_CONFIG.author.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-1.5 text-xs text-gray-300 transition hover:border-[#10B981] hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#10B981]" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-gray-400">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-gray-300 transition hover:text-white"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/ebooks"
                  className="text-gray-300 transition hover:text-white"
                >
                  SQA E-Book Series
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-gray-300 transition hover:text-white"
                >
                  Engineering & QA Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/#free-vault"
                  className="text-gray-300 transition hover:text-white"
                >
                  Free QA Vault (PDF)
                </Link>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.author.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-300 transition hover:text-white"
                >
                  Author Portfolio
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Mail className="h-4 w-4 text-[#818CF8]" />
                Subscribe to the Bug to Release Newsletter
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-400">
                Join {SITE_CONFIG.author.newsletterSubscribers} QA engineers &
                BAs receiving weekly test design teardowns, Postman tips, and
                release checklists.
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
                  className="flex-1 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#6366F1] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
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
                    status === "success" ? "text-[#10B981]" : "text-rose-400"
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

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#1F2937] pt-8 text-xs text-gray-500 sm:flex-row">
          <p>
            © 2026 Bug to Release —{" "}
            <span className="text-gray-300">{SITE_CONFIG.author.name}</span>.
            All rights reserved.
          </p>
          <p className="font-mono text-gray-500">
            Built for SQA Engineers • Ship with Confidence
          </p>
        </div>
      </div>
    </footer>
  );
}
