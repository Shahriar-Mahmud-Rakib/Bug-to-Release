"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ListChecks,
  Globe,
  Bell,
  Sparkles,
  Clock,
  Layers,
} from "lucide-react";
import { EBOOKS, type EbookItem } from "@/lib/config";
import { TocModal } from "@/components/TocModal";
import { CheckoutModal } from "@/components/CheckoutModal";
import { SampleReaderModal } from "@/components/SampleReaderModal";

interface EbookSeriesSectionProps {
  ebooks?: EbookItem[];
  bkashNumber: string;
  rocketNumber: string;
  gumroadBook1Url: string;
  gumroadBundleUrl: string;
  compact?: boolean;
}

const UPCOMING_COVER_STYLES = [
  "from-[#1E1B4B] via-[#312E81] to-[#0F172A] border-l-[#6366F1]",
  "from-[#064E3B] via-[#065F46] to-[#0F172A] border-l-[#10B981]",
];

function getPlannedSpecs(book: EbookItem, idx: number): string {
  if (idx === 1 || book.id === "book-2") {
    return `${book.pages || "210+ Pages"} • k6 & JMeter`;
  }
  if (idx === 2 || book.id === "book-3") {
    return `${book.pages || "240+ Pages"} • Python & Playwright`;
  }
  return `${book.pages || "200+ Pages"} • ${book.format}`;
}

export function EbookSeriesSection({
  ebooks = EBOOKS,
  bkashNumber,
  rocketNumber,
  gumroadBook1Url,
  gumroadBundleUrl,
}: EbookSeriesSectionProps) {
  const [tocBook, setTocBook] = useState<EbookItem | null>(null);
  const [sampleBook, setSampleBook] = useState<EbookItem | null>(null);
  const [modalState, setModalState] = useState<{
    book: EbookItem | null;
    mode: "checkout" | "waitlist";
  }>({ book: null, mode: "checkout" });

  const individualBooks = ebooks.filter((b) => b.status !== "bundle");
  const bundleBook = ebooks.find((b) => b.status === "bundle");

  function getGumroadUrl(book: EbookItem): string {
    if (book.gumroadUrl) return book.gumroadUrl;
    if (book.id === "bundle") return gumroadBundleUrl;
    return gumroadBook1Url;
  }

  return (
    <>
      {/* BALANCED, COMPACT 3-COLUMN EQUAL GRID */}
      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
        {individualBooks.map((book, idx) => {
          const isAvailable = book.status === "available";
          const discountPct =
            isAvailable &&
            book.originalPriceBdt &&
            book.originalPriceBdt > book.priceBdt
              ? Math.round(
                  ((book.originalPriceBdt - book.priceBdt) /
                    book.originalPriceBdt) *
                    100
                )
              : 0;

          return (
            <div
              key={book.id}
              className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-300 hover:-translate-y-1 ${
                isAvailable
                  ? "border-[#F59E0B]/60 shadow-xl shadow-slate-900/10 hover:shadow-2xl"
                  : "border-[#E2E8F0] shadow-sm hover:border-[#38BDF8] hover:shadow-lg"
              }`}
            >
              {/* Diagonal Discount Ribbon on Book 01 */}
              {discountPct > 0 && (
                <div className="pointer-events-none absolute right-0 top-0 z-20 h-24 w-24 overflow-hidden">
                  <div className="absolute right-[-28px] top-[18px] w-32 rotate-45 bg-gradient-to-r from-[#F59E0B] to-[#F97316] py-1 text-center font-mono text-[10px] font-extrabold tracking-wider text-white shadow-md">
                    {discountPct}% OFF
                  </div>
                </div>
              )}

              {/* Uniform Top Cover Showcase */}
              <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] px-4 py-6 sm:py-7">
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#06B6D4]/20 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-[#F59E0B]/15 blur-2xl" />

                {book.coverImage ? (
                  <div className="relative z-10 aspect-[3/4] w-44 overflow-hidden rounded-xl border border-slate-200/80 bg-[#0B1120] shadow-lg transition-transform duration-300 group-hover:scale-[1.03] sm:w-52">
                    <Image
                      src={book.coverImage}
                      alt={book.title}
                      fill
                      sizes="(max-width: 640px) 176px, 208px"
                      quality={95}
                      priority={idx === 0}
                      unoptimized={!book.coverImage.startsWith("/")}
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <div
                    className={`relative z-10 flex aspect-[3/4] w-44 flex-col justify-between rounded-r-xl rounded-l-sm border border-slate-200/30 border-l-4 bg-gradient-to-br p-5 text-white shadow-lg transition-transform duration-300 group-hover:scale-[1.03] sm:w-52 ${
                      UPCOMING_COVER_STYLES[
                        Math.max(0, idx - 1) % UPCOMING_COVER_STYLES.length
                      ]
                    }`}
                  >
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/80">
                      Edition 0{idx + 1}
                    </span>
                    <p className="line-clamp-4 text-[11px] font-extrabold leading-tight text-white">
                      {book.title}
                    </p>
                    <span className="font-mono text-[8px] font-semibold text-white/75">
                      &lt; BTR /&gt;
                    </span>
                  </div>
                )}
              </div>

              {/* Status Strip */}
              <div
                className={`flex items-center justify-between gap-2 border-b px-5 py-2.5 ${
                  isAvailable
                    ? "border-[#FDE047] bg-[#FEF9C3]/80"
                    : "border-[#E2E8F0] bg-[#F8FAFC]"
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isAvailable ? "text-[#713F12]" : "text-[#0369A1]"
                  }`}
                >
                  Edition 0{idx + 1}
                </span>
                {isAvailable ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#15803D]" />
                    {book.badge || "Available Now"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0369A1]">
                    <Clock className="h-3 w-3 text-[#0284C7]" />
                    Upcoming
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-5">
                <div>
                  <h2 className="text-lg font-extrabold leading-snug text-[#0F172A]">
                    {book.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#334155] sm:text-sm">
                    {book.subtitle}
                  </p>
                </div>

                {/* 3 Short Single-Line Highlights */}
                <ul className="mt-4 space-y-1.5 text-xs font-medium text-[#0F172A] sm:text-sm">
                  {book.highlights.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isAvailable ? "text-[#15803D]" : "text-[#0284C7]"
                        }`}
                      />
                      <span className="line-clamp-1">{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom-Aligned Pricing & Actions */}
                <div className="mt-auto pt-4 space-y-3">
                  {isAvailable ? (
                    <>
                      <div className="rounded-xl bg-[#FEFCE8]/90 px-3.5 py-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-extrabold text-[#0F172A]">
                              ৳{book.priceBdt}
                            </span>
                            {book.originalPriceBdt && (
                              <span className="text-xs text-[#475569] line-through">
                                ৳{book.originalPriceBdt}
                              </span>
                            )}
                            {discountPct > 0 && (
                              <span className="rounded-full bg-[#FEF08A] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#854D0E]">
                                {discountPct}% OFF
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] font-semibold text-[#475569]">
                            {book.pages || "114 Pages"} • 28 Chapters
                          </span>
                        </div>
                      </div>

                      <p className="text-center text-[11px] font-semibold text-[#065F46]">
                        ✓ Licensed PDF • ✓ 30-Day PRO Track • ✓ ShopKori Solutions
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          setModalState({ book, mode: "checkout" })
                        }
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-4 py-2.5 text-sm font-extrabold text-[#0F172A] shadow-md shadow-amber-500/20 transition hover:brightness-105"
                      >
                        <span>Get Instant Access — ৳{book.priceBdt}</span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </button>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSampleBook(book)}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#0369A1]/40 bg-[#F0F9FF] px-2.5 py-2 text-xs font-bold text-[#0369A1] transition hover:border-[#0369A1] hover:bg-[#E0F2FE]"
                        >
                          <span>📖</span>
                          <span>Free Sample (12p)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTocBook(book)}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-2 text-xs font-bold text-[#0F172A] transition hover:border-[#0369A1] hover:bg-[#E0F2FE]/50 hover:text-[#0369A1]"
                        >
                          <ListChecks className="h-3.5 w-3.5 shrink-0 text-[#0369A1]" />
                          <span>Table of Contents</span>
                        </button>
                      </div>

                      <a
                        href={getGumroadUrl(book)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#475569] transition hover:text-[#0369A1]"
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0" />
                        Outside Bangladesh? Global Edition ($
                        {Number(book.priceUsd).toFixed(2)})
                      </a>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF]/70 px-3.5 py-2.5">
                        <p className="font-mono text-xs font-semibold text-[#0369A1]">
                          {getPlannedSpecs(book, idx)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setModalState({ book, mode: "waitlist" })
                          }
                          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#0284C7] sm:text-sm"
                        >
                          <Bell className="h-4 w-4 shrink-0" />
                          Notify Me
                        </button>
                        <button
                          type="button"
                          onClick={() => setTocBook(book)}
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-xs font-bold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7] sm:text-sm"
                        >
                          <BookOpen className="h-4 w-4 shrink-0 text-[#0284C7]" />
                          Syllabus
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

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
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                {bundleBook.title}
              </h2>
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

              <h3 className="mt-4 text-base font-extrabold text-[#0F172A]">
                Unlocks After Book 2 &amp; 3 Release
              </h3>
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

      <SampleReaderModal
        book={sampleBook}
        onClose={() => setSampleBook(null)}
        onUnlockFull={(book) => setModalState({ book, mode: "checkout" })}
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
