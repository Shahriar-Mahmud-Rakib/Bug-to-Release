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
      "60+ real SQA interview Q&A in Bangla",
      "STLC, Test Design, Bug Reporting & API",
      "Scenario-based answers for job prep",
    ];
  }
  if (cat === "API & DevTools") {
    return [
      "DevTools & API verification workflows",
      "Status codes, assertions & payload checks",
      "Ready-to-use daily QA templates",
    ];
  }
  if (cat === "QA Guide") {
    return [
      "Structured SQA playbooks & workflows",
      "Web, mobile & API quality examples",
      "Actionable release sign-off templates",
    ];
  }
  return [
    "Android & iOS pre-release edge cases",
    "Offline, network & interrupt scenarios",
    "Play Store & App Store sign-off checks",
  ];
}

function getSlotClasses(offset: number): string {
  switch (offset) {
    case 0:
      return "z-30 translate-x-0 scale-100 opacity-100 shadow-2xl border-[#38BDF8] ring-2 ring-[#38BDF8]/20";
    case -1:
      return "z-20 -translate-x-[36%] sm:-translate-x-[58%] lg:-translate-x-[66%] scale-90 opacity-80 shadow-lg border-[#E2E8F0] cursor-pointer hover:opacity-95";
    case 1:
      return "z-20 translate-x-[36%] sm:translate-x-[58%] lg:translate-x-[66%] scale-90 opacity-80 shadow-lg border-[#E2E8F0] cursor-pointer hover:opacity-95";
    case -2:
      return "hidden md:flex z-10 -translate-x-[112%] lg:-translate-x-[126%] scale-[0.80] opacity-50 shadow-md border-[#E2E8F0] cursor-pointer hover:opacity-75";
    case 2:
      return "hidden md:flex z-10 translate-x-[112%] lg:translate-x-[126%] scale-[0.80] opacity-50 shadow-md border-[#E2E8F0] cursor-pointer hover:opacity-75";
    default:
      return offset < 0
        ? "z-0 -translate-x-[145%] scale-75 opacity-0 pointer-events-none border-transparent"
        : "z-0 translate-x-[145%] scale-75 opacity-0 pointer-events-none border-transparent";
  }
}

export function FreeVaultSection({ resources }: FreeVaultSectionProps) {
  const [virtualIndex, setVirtualIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [modalResource, setModalResource] = useState<FreeResourceItem | null>(
    null
  );

  const count = resources.length;

  useEffect(() => {
    if (count <= 1 || isPaused || modalResource) return;
    const timer = window.setInterval(() => {
      setVirtualIndex((prev) => prev + 1);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [count, isPaused, modalResource]);

  if (count === 0) return null;

  // Build a ring of at least 6 items so every card keeps a stable React key
  // and physically glides across positions when virtualIndex changes.
  const repeatFactor = count >= 6 ? 1 : Math.ceil(6 / count);
  const ring = Array.from(
    { length: count * repeatFactor },
    (_, i) => resources[i % count]
  );
  const ringSize = ring.length;
  const activeRingIdx = ((virtualIndex % ringSize) + ringSize) % ringSize;
  const safeActive = ((virtualIndex % count) + count) % count;

  function handlePrev() {
    setVirtualIndex((prev) => prev - 1);
  }

  function handleNext() {
    setVirtualIndex((prev) => prev + 1);
  }

  return (
    <>
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="rounded-3xl border border-[#FACC15] bg-gradient-to-b from-[#FEFCE8] via-white to-[#F0F9FF]/60 px-4 py-8 sm:px-8 sm:py-12 shadow-lg shadow-amber-500/10"
      >
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3.5 py-1 font-mono text-xs font-semibold text-[#15803D]">
            <Sparkles className="h-3.5 w-3.5" />
            Free QA Vault ({count} {count === 1 ? "Free PDF" : "Free PDFs"})
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Practical SQA Guides &amp; Checklists — 100% Free
          </h2>
          <p className="text-xs leading-relaxed text-[#475569] sm:text-sm">
            Click any card to focus or unlock instant PDF download. Unlock once
            for 1-click access to every resource.
          </p>
        </div>

        {/* 5-Card Stacked Coverflow Stage */}
        <div className="relative mx-auto mt-8 flex h-[475px] w-full max-w-5xl items-center justify-center overflow-hidden sm:h-[490px]">
          {ring.map((item, ringIdx) => {
            let offset = ringIdx - activeRingIdx;
            if (offset > ringSize / 2) offset -= ringSize;
            if (offset < -ringSize / 2) offset += ringSize;

            const category = getFreeResourceCategory(item);
            const highlights = getHighlightsForResource(item);
            const isCenter = offset === 0;
            const isVisible = Math.abs(offset) <= 2;

            return (
              <div
                key={`ring-${ringIdx}-${item.id}`}
                onClick={() => {
                  if (!isCenter && isVisible) {
                    setVirtualIndex((prev) => prev + offset);
                  }
                }}
                role={!isCenter && isVisible ? "button" : undefined}
                tabIndex={!isCenter && isVisible ? 0 : undefined}
                aria-hidden={!isVisible}
                onKeyDown={(e) => {
                  if (
                    !isCenter &&
                    isVisible &&
                    (e.key === "Enter" || e.key === " ")
                  ) {
                    e.preventDefault();
                    setVirtualIndex((prev) => prev + offset);
                  }
                }}
                className={`absolute flex w-[275px] sm:w-[305px] flex-col justify-between rounded-3xl border bg-white p-4 transition-all duration-500 ease-out will-change-transform ${getSlotClasses(
                  offset
                )}`}
              >
                {/* Top: Auto-generated 3D Mini Book Cover */}
                <FreeBookCoverCard
                  title={item.title}
                  category={category}
                  fileName={item.fileName}
                  compact
                />

                {/* Middle: Title + 2-3 Short Bullet Topics */}
                <div className="mt-3.5 space-y-2.5 px-1">
                  <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-[#0F172A]">
                    {item.title}
                  </h3>
                  <ul className="space-y-1.5 text-[11px] font-medium text-[#334155]">
                    {highlights.map((topic) => (
                      <li key={topic} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        <span className="line-clamp-1">{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom: Full-width Get Free PDF CTA */}
                <div className="mt-4">
                  <button
                    type="button"
                    tabIndex={isVisible ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isCenter) {
                        setVirtualIndex((prev) => prev + offset);
                      } else {
                        setModalResource(item);
                      }
                    }}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${
                      isCenter
                        ? "bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white shadow-md shadow-sky-600/20 hover:brightness-110"
                        : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
                    }`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Get Free PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls + Pill Indicators + Browse All Link */}
        <div className="mt-4 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous free resource"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-0.5 px-1">
              {resources.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const delta = idx - safeActive;
                    setVirtualIndex((prev) => prev + delta);
                  }}
                  aria-label={`Focus ${item.title}`}
                  className="inline-flex min-h-[40px] min-w-[28px] items-center justify-center px-1"
                >
                  <span
                    className={`h-2 rounded-full transition-all ${
                      idx === safeActive
                        ? "w-7 bg-[#0284C7]"
                        : "w-2 bg-[#94A3B8] hover:bg-[#64748B]"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next free resource"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Link
            href="/free-vault"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            Browse All Free Resources ({count})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <FreeResourceLeadModal
        resource={modalResource}
        onClose={() => setModalResource(null)}
      />
    </>
  );
}
