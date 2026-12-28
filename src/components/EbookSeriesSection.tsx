"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BookOpen,
  CheckCircle2,
  ListChecks,
  Globe,
  Smartphone,
  Bell,
  Sparkles,
  Clock,
  Layers,
} from "lucide-react";
import { BookCoverArt } from "@/components/VisualGraphics";
import { EBOOKS, type EbookItem } from "@/lib/config";
import { TocModal } from "@/components/TocModal";
import { CheckoutModal } from "@/components/CheckoutModal";

interface EbookSeriesSectionProps {
  ebooks?: EbookItem[];
  bkashNumber: string;
  rocketNumber: string;
  gumroadBook1Url: string;
  gumroadBundleUrl: string;
  compact?: boolean;
}

const MINI_COVER_STYLES = [
  "from-[#1E1B4B] via-[#312E81] to-[#0F172A] border-l-[#6366F1]",
  "from-[#064E3B] via-[#065F46] to-[#0F172A] border-l-[#10B981]",
];

export function EbookSeriesSection({
  ebooks = EBOOKS,
  bkashNumber,
  rocketNumber,
  gumroadBook1Url,
  gumroadBundleUrl,
  compact = false,
}: EbookSeriesSectionProps) {
  const [tocBook, setTocBook] = useState<EbookItem | null>(null);
  const [modalState, setModalState] = useState<{
    book: EbookItem | null;
    mode: "checkout" | "waitlist";
  }>({ book: null, mode: "checkout" });

  const individualBooks = ebooks.filter((b) => b.status !== "bundle");
  const heroBook =
    individualBooks.find((b) => b.status === "available") ?? individualBooks[0];
  const upcomingBooks = individualBooks.filter((b) => b.id !== heroBook?.id);
  const bundleBook = ebooks.find((b) => b.status === "bundle");

  function getGumroadUrl(book: EbookItem): string {
    if (book.gumroadUrl) return book.gumroadUrl;
    if (book.id === "bundle") return gumroadBundleUrl;
    return gumroadBook1Url;
  }

  const discountPct =
    heroBook &&
    heroBook.originalPriceBdt &&
    heroBook.originalPriceBdt > heroBook.priceBdt
      ? Math.round(
          ((heroBook.originalPriceBdt - heroBook.priceBdt) /
            heroBook.originalPriceBdt) *
            100
        )
      : 0;

  return (
    <>
      {/* 1. TOP WIDE HERO BOOK CARD */}
      {heroBook && (
        <div className="group relative overflow-hidden rounded-3xl border border-[#F59E0B]/50 bg-white shadow-xl shadow-slate-900/10">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Side: Large Eye-Catching Book Cover */}
            <div className="relative flex min-h-[340px] md:min-h-[380px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E1B4B] p-6 sm:p-8 md:col-span-5">
              {/* Studio ambient glows */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#06B6D4]/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-[#F59E0B]/20 blur-3xl" />

              {/* Available Now Badge */}
              <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/40 bg-[#064E3B]/90 px-3 py-1 font-mono text-[11px] font-bold text-[#6EE7B7] shadow-sm backdrop-blur-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#34D399]" />
                {heroBook.badge || "Available Now"}
              </span>

              {/* Diagonal Discount Ribbon */}
              {discountPct > 0 && (
                <div className="pointer-events-none absolute right-0 top-0 z-20 h-24 w-24 overflow-hidden">
                  <div className="absolute right-[-28px] top-[18px] w-32 rotate-45 bg-gradient-to-r from-[#F59E0B] to-[#F97316] py-1 text-center font-mono text-[10px] font-extrabold tracking-wider text-white shadow-md">
                    {discountPct}% OFF
                  </div>
                </div>
              )}

              {/* Large 3D-Tilted Book Cover */}
              {heroBook.coverImage ? (
                <div className="relative z-10 flex items-center justify-center [transform:perspective(1000px)_rotateY(-8deg)] transition-transform duration-300 group-hover:scale-[1.03] group-hover:[transform:perspective(1000px)_rotateY(-2deg)]">
                  <Image
                    src={heroBook.coverImage}
                    alt={heroBook.title}
                    width={420}
                    height={540}
                    priority
                    unoptimized={!heroBook.coverImage.startsWith("/")}
                    className="h-64 w-auto rounded-xl object-contain shadow-[0_24px_45px_rgba(6,182,212,0.28)] sm:h-72 md:h-80"
                  />
                </div>
              ) : (
                <BookCoverArt
                  title={heroBook.title}
                  seriesLabel={heroBook.seriesLabel}
                  isAvailable
                  editionIndex={0}
                />
              )}
            </div>

            {/* Right Side: Compact High-Conversion Details */}
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 md:col-span-7 space-y-5">
              <div>
                <span className="inline-flex items-center rounded-full border border-[#FDE047] bg-[#FEF9C3] px-3 py-1 font-mono text-[11px] font-bold text-[#713F12]">
                  Edition 01 • Manual QA Playbook
                </span>
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                  {heroBook.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#334155]">
                  {compact ? heroBook.subtitle : heroBook.description}
                </p>
              </div>

              {/* 3 Crisp Single-Line Highlights */}
              <ul className="space-y-2 text-xs font-medium text-[#0F172A] sm:text-sm">
                {heroBook.highlights.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                    <span className="line-clamp-1">{item}</span>
                  </li>
                ))}
              </ul>

              {/* Price & Specs Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FDE047] bg-[#FEFCE8]/70 px-4 py-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-[#0F172A]">
                    ৳{heroBook.priceBdt}
                  </span>
                  {heroBook.originalPriceBdt && (
                    <span className="text-xs font-medium text-[#475569] line-through">
                      ৳{heroBook.originalPriceBdt} BDT
                    </span>
                  )}
                  <span className="font-mono text-xs font-semibold text-[#475569]">
                    • ${heroBook.priceUsd} USD
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#334155]">
                  {heroBook.pages} • {heroBook.format}
                </span>
              </div>

              {/* Single-Line Compact Ecosystem Pill Bar */}
              <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] px-3.5 py-2.5 text-[11px] font-semibold text-[#065F46]">
                <span className="font-mono font-bold uppercase text-[#047857]">
                  Includes Free:
                </span>{" "}
                ✓ Licensed Watermarked PDF &nbsp;•&nbsp; ✓ 10/day AI Mentor
                Reviews &nbsp;•&nbsp; ✓ ShopKori Lab Solutions
              </div>

              {/* Action Buttons Row */}
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      setModalState({ book: heroBook, mode: "checkout" })
                    }
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-4 py-3 text-sm font-extrabold text-[#0F172A] shadow-md shadow-amber-500/25 transition hover:brightness-105"
                  >
                    <Smartphone className="h-4 w-4 shrink-0" />
                    Buy Now — ৳{heroBook.priceBdt}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTocBook(heroBook)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm font-bold text-[#0F172A] transition hover:border-[#0284C7] hover:bg-[#E0F2FE]/50 hover:text-[#0369A1]"
                  >
                    <ListChecks className="h-4 w-4 shrink-0 text-[#0284C7]" />
                    Preview TOC
                  </button>
                </div>

                <a
                  href={getGumroadUrl(heroBook)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#475569] transition hover:text-[#0284C7]"
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  Buy internationally (Card / PayPal • ${heroBook.priceUsd})
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BOTTOM COMPACT 2-CARD ROADMAP (Edition 02 & 03) */}
      {upcomingBooks.length > 0 && (
        <div className="mt-8 space-y-3">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#475569]">
            Upcoming in the 3-Book Series
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {upcomingBooks.map((book, idx) => {
              const coverStyle =
                MINI_COVER_STYLES[idx % MINI_COVER_STYLES.length];
              return (
                <div
                  key={book.id}
                  className="flex items-stretch gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition hover:border-[#38BDF8] hover:shadow-md"
                >
                  {/* Left: Crisp Mini Cover Thumbnail */}
                  <div
                    className={`flex w-24 sm:w-28 shrink-0 flex-col justify-between rounded-r-xl rounded-l-sm border-l-4 bg-gradient-to-br p-3 text-white shadow-md ${coverStyle}`}
                  >
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/80">
                      Edition 0{idx + 2}
                    </span>
                    <p className="line-clamp-3 text-[11px] font-extrabold leading-tight text-white">
                      {book.title}
                    </p>
                    <span className="font-mono text-[8px] font-semibold text-white/70">
                      &lt; BTR /&gt;
                    </span>
                  </div>

                  {/* Right: Compact Details & Actions */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#0369A1]">
                          Edition 0{idx + 2}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0369A1]">
                          <Clock className="h-2.5 w-2.5" />
                          Upcoming
                        </span>
                      </div>
                      <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-snug text-[#0F172A] sm:text-base">
                        {book.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-xs text-[#475569]">
                        {book.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setModalState({ book, mode: "waitlist" })
                        }
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#0284C7]"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        Notify Me
                      </button>
                      <button
                        type="button"
                        onClick={() => setTocBook(book)}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#0284C7]" />
                        Syllabus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Complete Full-Stack SQA Bundle Card */}
      {bundleBook && (
        <div className="relative mt-10 overflow-hidden rounded-3xl border border-[#06B6D4]/40 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-6 sm:p-10 shadow-2xl">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#06B6D4]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#F59E0B]/15 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3.5 lg:max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/20 px-3 py-1 font-mono text-xs font-bold text-[#34D399]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {bundleBook.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/40 bg-[#06B6D4]/15 px-3 py-1 font-mono text-xs font-semibold text-[#22D3EE]">
                  <Layers className="h-3.5 w-3.5" />
                  {bundleBook.seriesLabel}
                </span>
              </div>
              <h3 className="text-2xl font-extrabold text-white sm:text-3xl">
                {bundleBook.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {bundleBook.description}
              </p>
              <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
                {bundleBook.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-100 backdrop-blur-xs"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col rounded-2xl border border-[#06B6D4]/30 bg-white p-6 shadow-2xl lg:w-80">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-[11px] font-bold text-[#0369A1]">
                  <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
                  Coming Soon
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                  Bundle
                </span>
              </div>

              <h4 className="mt-4 text-base font-extrabold text-[#0F172A]">
                Unlocks After Book 2 &amp; 3 Release
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
                Complete 3-book bundle pricing and instant checkout will open
                once Books 2 &amp; 3 are published. Join the waitlist for
                launch-day subscriber savings.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({ book: bundleBook, mode: "waitlist" })
                  }
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-4 py-3 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/25 transition hover:brightness-105"
                >
                  <Bell className="h-4 w-4" />
                  Notify Me on Launch
                </button>
                <button
                  type="button"
                  onClick={() => setTocBook(bundleBook)}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#0284C7]" />
                  View Bundle Syllabus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <TocModal
        book={tocBook}
        seriesBooks={individualBooks}
        onClose={() => setTocBook(null)}
        onBuyClick={(book) => setModalState({ book, mode: "checkout" })}
      />

      <CheckoutModal
        key={`${modalState.book?.id || "none"}-${modalState.mode}`}
        book={modalState.book}
        books={ebooks}
        mode={modalState.mode}
        bkashNumber={bkashNumber}
        rocketNumber={rocketNumber}
        onClose={() => setModalState({ book: null, mode: "checkout" })}
      />
    </>
  );
}
