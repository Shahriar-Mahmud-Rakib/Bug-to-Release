"use client";

import { useEffect, useState } from "react";
import type { TrustStats } from "@/lib/trust-stats";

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

export function TrustBar({ initialStats, variant = "hero" }: TrustBarProps) {
  const [stats, setStats] = useState<TrustStats>(
    initialStats ?? FALLBACK_STATS
  );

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

  const isFooter = variant === "footer";

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border px-4 py-2.5 text-center font-mono text-[11px] sm:text-xs ${
        isFooter
          ? "border-white/20 bg-white/10 text-sky-50 backdrop-blur-xs"
          : "border-[#BAE6FD] bg-[#F0F9FF]/90 text-[#0F172A] shadow-2xs"
      }`}
    >
      <span className="inline-flex items-center gap-2 font-semibold">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        {stats.learnersCount}+ Learners Practicing in QA Lab
      </span>
      <span className={isFooter ? "text-white/80" : "text-[#475569]"}>•</span>
      <span className="font-semibold">
        {stats.freeResourcesCount} Free QA{" "}
        {stats.freeResourcesCount === 1 ? "Guide" : "Guides"} Available
      </span>
      <span className={isFooter ? "text-white/80" : "text-[#475569]"}>•</span>
      <span className="font-semibold">
        {stats.totalGuidesDownloaded}+ Guides Downloaded
      </span>
    </div>
  );
}

