"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import type { SaleEventConfig } from "@/lib/sale-events";

interface TimeLeft {
  days: number;
  hours: number;
  mins: number;
  secs: number;
}

function getTimeLeft(endsAtIso: string): TimeLeft | null {
  const diff = new Date(endsAtIso).getTime() - Date.now();
  if (diff <= 0 || Number.isNaN(diff)) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

export function FlashSaleBanner({ event }: { event: SaleEventConfig }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    event.is_active ? getTimeLeft(event.ends_at) : null
  );

  useEffect(() => {
    if (!event.is_active) {
      setTimeLeft(null);
      return;
    }
    const update = () => setTimeLeft(getTimeLeft(event.ends_at));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [event.is_active, event.ends_at]);

  if (!event.is_active || !timeLeft) {
    return null;
  }

  const units = [
    { label: "Days", value: String(timeLeft.days).padStart(2, "0") },
    { label: "Hours", value: String(timeLeft.hours).padStart(2, "0") },
    { label: "Mins", value: String(timeLeft.mins).padStart(2, "0") },
    { label: "Secs", value: String(timeLeft.secs).padStart(2, "0") },
  ];

  return (
    <div className="border-b border-[#F59E0B]/40 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-3 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-center sm:justify-start sm:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#0F172A] shadow-xs">
            <Flame className="h-3.5 w-3.5" />
            {event.title}
          </span>
          {event.banner_message && (
            <span className="text-xs font-medium text-slate-200 sm:text-sm">
              {event.banner_message}
            </span>
          )}
          {event.event_price_bdt && (
            <span className="rounded-lg border border-[#10B981]/40 bg-[#10B981]/20 px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#34D399]">
              Special: ৳{event.event_price_bdt}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {units.map((u) => (
              <div
                key={u.label}
                className="flex flex-col items-center rounded-lg border border-white/15 bg-white/10 px-2 py-1 backdrop-blur-xs"
              >
                <span className="font-mono text-xs font-extrabold text-[#22D3EE] sm:text-sm">
                  {u.value}
                </span>
                <span className="font-mono text-[8px] uppercase text-slate-300">
                  {u.label}
                </span>
              </div>
            ))}
          </div>

          <Link
            href="/ebooks"
            className="inline-flex items-center gap-1 rounded-xl bg-[#F59E0B] px-3.5 py-2 text-xs font-extrabold text-[#0F172A] transition hover:bg-[#FBBF24]"
          >
            Claim Offer
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

