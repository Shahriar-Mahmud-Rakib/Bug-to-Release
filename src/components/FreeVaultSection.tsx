"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Sparkles,
} from "lucide-react";
import type { FreeResourceItem } from "@/lib/catalog";
import { FreeBookCoverCard } from "@/components/FreeBookCoverCard";
import {
  FreeResourceLeadModal,
  getFreeResourceCategory,
} from "@/components/FreeResourceLeadModal";

interface FreeVaultSectionProps {
  resources: FreeResourceItem[];
}

function getHighlightsForResource(item: FreeResourceItem): string[] {
  if (item.highlights && item.highlights.length > 0) {
    return item.highlights.slice(0, 3);
  }
  const cat = getFreeResourceCategory(item);
  if (cat === "Interview Prep") {
    return [
      "60+ real SQA interview questions & clear Bangla answers",
      "Covers STLC, Test Design, Bug Reporting, API & SQL",
      "Scenario-based problem solving for job-ready confidence",
    ];
  }
  if (cat === "API & DevTools") {
    return [
      "Practical DevTools & API verification workflows",
      "Step-by-step assertions, status codes & payload checks",
      "Ready-to-use templates for daily QA execution",
    ];
  }
  if (cat === "QA Guide") {
    return [
      "Structured SQA playbooks & practical testing workflows",
      "Real-world examples for web, mobile & API quality",
      "Actionable templates to ship with confidence",
    ];
  }
  return [
    "Pre-release Android & iOS edge cases & network states",
    "Call/notification interrupts, permissions & performance",
    "Production-ready Play Store & App Store sign-off checks",
  ];
}

export function FreeVaultSection({ resources }: FreeVaultSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [modalResource, setModalResource] = useState<FreeResourceItem | null>(
    null
  );

  const count = resources.length;

  useEffect(() => {
    if (count <= 1 || isPaused || modalResource) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [count, isPaused, modalResource]);

  if (count === 0) return null;

  const safeIndex = activeIndex % count;
  const active = resources[safeIndex];
  const category = getFreeResourceCategory(active);
  const highlights = getHighlightsForResource(active);

  function handlePrev() {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % count);
  }

  return (
    <>
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="relative overflow-hidden rounded-3xl border border-[#FACC15] bg-gradient-to-br from-[#FEFCE8] via-white to-[#FEF9C3]/60 p-5 sm:p-10 lg:p-12 shadow-lg shadow-amber-500/10"
      >
        {/* Top Row: Dynamic Count Badge + Carousel Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Free QA Vault ({count}{" "}
              {count === 1 ? "Free PDF" : "Free PDFs"})
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold text-[#0369A1]">
              {category}
            </span>
          </div>

          {count > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous free resource"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5 px-1">
                {resources.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${item.title}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeIndex
                        ? "w-6 bg-[#0284C7]"
                        : "w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next free resource"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Slide Content */}
        <div
          key={active.id}
          className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10"
        >
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#FDE047] bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#713F12]">
              {active.fileName}
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              {active.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
              {active.subtitle}
            </p>

            {/* 3 Key Bullet Highlights */}
            <ul className="space-y-2 rounded-2xl border border-[#FDE047] bg-white/90 p-4 text-xs font-medium text-[#0F172A]">
              {highlights.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setModalResource(active)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                Get Free PDF
              </button>

              <Link
                href="/free-vault"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-bold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                Browse All Free Resources
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right: Zero-Image Auto-Styled Book Cover Card */}
          <div className="min-w-0 lg:col-span-6">
            <FreeBookCoverCard
              title={active.title}
              category={category}
              fileName={active.fileName}
            />
          </div>
        </div>
      </div>

      <FreeResourceLeadModal
        resource={modalResource}
        onClose={() => setModalResource(null)}
      />
    </>
  );
}
