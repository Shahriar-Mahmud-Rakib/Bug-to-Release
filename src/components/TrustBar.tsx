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
        spotlightColor="rgba(52, 211, 153, 0.22)"
        className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-white/[0.07]"
      >
        <div className="flex items-center justify-between">
          <span className="btr-shiny-pill inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            LIVE LAB
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
            <Users className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 flex items-baseline gap-2.5">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-white sm:text-4xl">
            {animatedLearners}+
          </p>
          <span className="rounded-md border border-emerald-400/25 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            ↗ Active
          </span>
        </div>
        <p className="mt-2 text-sm font-bold text-white">
          Active QA Learners
        </p>
        <p className="mt-0.5 text-xs text-slate-300">
          Practicing real-world bugs in Lab
        </p>
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
        </div>
      </SpotlightCard>

      {/* Card 2: Free QA Playbooks */}
      <SpotlightCard
        spotlightColor="rgba(56, 189, 248, 0.22)"
        className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-white/[0.07]"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
            FREE VAULT
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
            <BookOpen className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 flex items-baseline gap-2.5">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-white sm:text-4xl">
            {animatedGuides}
          </p>
          <span className="rounded-md border border-sky-400/25 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
            100% Free
          </span>
        </div>
        <p className="mt-2 text-sm font-bold text-white">
          Free QA Playbooks
        </p>
        <p className="mt-0.5 text-xs text-slate-300">
          Instant Bangla &amp; English PDF guides
        </p>
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300" />
        </div>
      </SpotlightCard>

      {/* Card 3: Guides Downloaded */}
      <SpotlightCard
        spotlightColor="rgba(251, 191, 36, 0.22)"
        className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40 hover:bg-white/[0.07]"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
            COMMUNITY
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
            <Download className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 flex items-baseline gap-2.5">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-white sm:text-4xl">
            {animatedDownloads}+
          </p>
          <span className="rounded-md border border-amber-400/25 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
            Verified
          </span>
        </div>
        <p className="mt-2 text-sm font-bold text-white">
          Guides Downloaded
        </p>
        <p className="mt-0.5 text-xs text-slate-300">
          Used for interview &amp; release prep
        </p>
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-amber-400 to-orange-400" />
        </div>
      </SpotlightCard>
    </div>
  );
}
