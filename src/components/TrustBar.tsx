"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Download, Users } from "lucide-react";
import type { TrustStats } from "@/lib/trust-stats";
import { SpotlightCard } from "@/components/MotionPrimitives";

interface TrustBarProps {
  initialStats?: TrustStats;
  variant?: "hero" | "footer";
}

const FALLBACK_STATS: TrustStats = {
  freeResourcesCount: 2,
  totalDownloads: 0,
  verifiedReaders: 0,
  learnersCount: 120,
  totalGuidesDownloaded: 85,
};

function useCountUp(target: number, enabled: boolean, durationMs = 1200): number {
  const [value, setValue] = useState(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => setValue(target));
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = 0;
    const start = performance.now();

    function tick(now: number) {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, enabled, durationMs]);

  return enabled ? value : target;
}

export function TrustBar({ initialStats, variant = "hero" }: TrustBarProps) {
  const [stats, setStats] = useState<TrustStats>(
    initialStats ?? FALLBACK_STATS
  );
  const [hasEntered, setHasEntered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialStats) return;
    let active = true;
    fetch("/api/stats/trust")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: TrustStats | null) => {
        if (active && data && typeof data.freeResourcesCount === "number") {
          setStats(data);
        }
      })
      .catch(() => {
        // Keep fallback silently
      });
    return () => {
      active = false;
    };
  }, [initialStats]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || variant === "footer") {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [variant]);

  const animatedLearners = useCountUp(
    stats.learnersCount,
    variant === "hero" && hasEntered
  );
  const animatedGuides = useCountUp(
    stats.freeResourcesCount,
    variant === "hero" && hasEntered
  );
  const animatedDownloads = useCountUp(
    stats.totalGuidesDownloaded,
    variant === "hero" && hasEntered
  );

  if (variant === "footer") {
    return (
      <div
        ref={containerRef}
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          {stats.learnersCount}+ Active QA Learners
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
          <BookOpen className="h-3.5 w-3.5 text-[#FEF08A]" />
          {stats.freeResourcesCount} Free QA Playbooks
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
          <Download className="h-3.5 w-3.5 text-[#A7F3D0]" />
          {stats.totalGuidesDownloaded}+ Guides Downloaded
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
    >
      {/* Card 1: Active QA Learners */}
      <SpotlightCard
        spotlightColor="rgba(16, 185, 129, 0.16)"
        className="relative overflow-hidden rounded-2xl border border-[#CBD5E1]/90 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#34D399] hover:shadow-lg"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#06B6D4]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#10B981]/10 blur-2xl"
        />
        <div className="flex items-center justify-between">
          <span className="btr-shiny-pill inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            LIVE
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] text-white shadow-sm shadow-emerald-500/25">
            <Users className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-[#0F172A] sm:text-[34px]">
            {animatedLearners}+
          </p>
          <span className="rounded-md bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#047857]">
            ↗ Active
          </span>
        </div>
        <p className="mt-1.5 text-sm font-extrabold text-[#0F172A]">
          Active QA Learners
        </p>
        <p className="mt-0.5 text-xs leading-snug text-[#475569]">
          Practicing real-world bugs in Lab
        </p>
      </SpotlightCard>

      {/* Card 2: Free QA Playbooks */}
      <SpotlightCard
        spotlightColor="rgba(2, 132, 199, 0.16)"
        className="relative overflow-hidden rounded-2xl border border-[#BAE6FD] bg-gradient-to-br from-white via-white to-[#F0F9FF] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#38BDF8] hover:shadow-lg"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#22D3EE]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#0284C7]/10 blur-2xl"
        />
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
            FREE VAULT
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0369A1] text-white shadow-sm shadow-sky-500/25">
            <BookOpen className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-[#0F172A] sm:text-[34px]">
            {animatedGuides}
          </p>
          <span className="rounded-md bg-[#E0F2FE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
            100% Free
          </span>
        </div>
        <p className="mt-1.5 text-sm font-extrabold text-[#0F172A]">
          Free QA Playbooks
        </p>
        <p className="mt-0.5 text-xs leading-snug text-[#475569]">
          Instant Bangla &amp; English PDF guides
        </p>
      </SpotlightCard>

      {/* Card 3: Guides Downloaded */}
      <SpotlightCard
        spotlightColor="rgba(245, 158, 11, 0.18)"
        className="relative overflow-hidden rounded-2xl border border-[#FDE68A] bg-gradient-to-br from-white via-white to-[#FEFCE8] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F59E0B] hover:shadow-lg"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F97316]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#F59E0B]/12 blur-2xl"
        />
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-[#FDE047] bg-[#FEF9C3] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#713F12]">
            COMMUNITY
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white shadow-sm shadow-amber-500/25">
            <Download className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-[#0F172A] sm:text-[34px]">
            {animatedDownloads}+
          </p>
          <span className="rounded-md bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#92400E]">
            Verified
          </span>
        </div>
        <p className="mt-1.5 text-sm font-extrabold text-[#0F172A]">
          Guides Downloaded
        </p>
        <p className="mt-0.5 text-xs leading-snug text-[#475569]">
          Used for interview &amp; release prep
        </p>
      </SpotlightCard>
    </div>
  );
}
