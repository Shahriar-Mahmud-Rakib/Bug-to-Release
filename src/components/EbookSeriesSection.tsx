"use client";

import { useState } from "react";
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
import {
  BookCoverArt,
} from "@/components/VisualGraphics";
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
  const bundleBook = ebooks.find((b) => b.status === "bundle");

  function getGumroadUrl(book: EbookItem): string {
    if (book.gumroadUrl) return book.gumroadUrl;
    if (book.id === "bundle") return gumroadBundleUrl;
    return gumroadBook1Url;
  }

  return (
    <>
      <div className="grid gap-7 lg:grid-cols-3">
        {individualBooks.map((book, idx) => {
          const isAvailable = book.status === "available";
          return (
            <div
              key={book.id}
              className={`group relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-1 ${
                isAvailable
                  ? "border-[#F59E0B]/60 bg-white shadow-xl shadow-slate-900/10 hover:shadow-2xl"
                  : "border-[#E2E8F0] bg-white shadow-sm hover:border-[#06B6D4] hover:shadow-lg"
              }`}
            >
              {/* High-Contrast Corner Discount Ribbon for Available Books */}
              {isAvailable && book.originalPriceBdt && book.originalPriceBdt > book.priceBdt && (
                <div className="pointer-events-none absolute right-0 top-0 z-20 overflow-hidden h-24 w-24">
                  <div className="absolute right-[-28px] top-[18px] w-32 rotate-45 bg-gradient-to-r from-[#F59E0B] to-[#F97316] py-1 text-center font-mono text-[10px] font-extrabold tracking-wider text-white shadow-md">
                    {Math.round(
                      ((book.originalPriceBdt - book.priceBdt) /
                        book.originalPriceBdt) *
                        100
                    )}
                    % OFF
                  </div>
                </div>
              )}

              {/* 3D Book Cover Visual */}
              <BookCoverArt
                title={book.title}
                seriesLabel={book.seriesLabel}
                isAvailable={isAvailable}
                editionIndex={idx}
                coverImage={book.coverImage}
              />

              {/* Sleek Book Status Strip */}
              <div
                className={`px-6 py-3 border-b ${
                  isAvailable
                    ? "bg-[#FEF9C3]/80 border-[#FDE047]"
                    : "bg-[#F8FAFC] border-[#E2E8F0]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      isAvailable ? "text-[#713F12]" : "text-[#0369A1]"
                    }`}
                  >
                    Edition 0{idx + 1}
                  </span>
                  {isAvailable ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D] shadow-2xs">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#15803D]" />
                      {book.badge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0369A1]">
                      <Clock className="h-3 w-3 text-[#0284C7]" />
                      {book.badge}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-extrabold text-[#0F172A] leading-snug">
                  {book.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                  {compact ? book.subtitle : book.description}
                </p>

                {/* Highlights */}
                <ul
                  className={`mt-5 flex-1 space-y-2.5 border-t pt-5 ${
                    isAvailable ? "border-[#FDE047]" : "border-[#E2E8F0]"
                  }`}
                >
                  {book.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#334155]"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isAvailable ? "text-[#15803D]" : "text-[#0284C7]"
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Pricing / Release Status */}
                <div
                  className={`mt-6 rounded-2xl border p-4 ${
                    isAvailable
                      ? "border-[#FDE047] bg-white shadow-2xs"
                      : "border-[#BAE6FD] bg-[#F0F9FF]/60"
                  }`}
                >
                  {isAvailable ? (
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-extrabold text-[#0F172A]">
                          ৳{book.priceBdt}
                        </span>
                        {book.originalPriceBdt && (
                          <span className="ml-2 text-xs text-[#64748B] line-through">
                            ৳{book.originalPriceBdt}
                          </span>
                        )}
                        <span className="ml-1.5 font-mono text-xs text-[#475569]">
                          BDT
                        </span>
                      </div>
                      <div className="text-right font-mono text-xs text-[#475569]">
                        <span className="font-bold text-[#0F172A]">
                          ${book.priceUsd}
                        </span>{" "}
                        USD
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-[#0369A1]">
                        <Clock className="h-3 w-3 text-[#06B6D4]" />
                        Upcoming
                      </span>
                      <span className="font-mono text-[11px] font-medium text-[#475569]">
                        In Production
                      </span>
                    </div>
                  )}
                  <p className="mt-1.5 font-mono text-[11px] text-[#475569]">
                    {book.pages} • {book.format}
                  </p>

                  {isAvailable && (
                    <div className="mt-3 rounded-xl border border-[#10B981]/35 bg-gradient-to-br from-[#ECFDF5] via-white to-[#EEF2FF]/70 p-3 space-y-1.5">
                      <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#047857]">
                        What You Unlock (Included Free with Book)
                      </p>
                      <ul className="space-y-1 text-[11px] font-medium text-[#0F172A]">
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                          <span>
                            Licensed Watermarked PDF (Instant Download via Order
                            ID)
                          </span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                          <span>
                            10 Daily AI QA Mentor Reviews (/practice/ai-mentor)
                          </span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                          <span>
                            Full ShopKori Bug-Hunt Lab Solutions &amp; Future
                            Book Updates
                          </span>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-5 space-y-2.5">
                  {isAvailable ? (
                    <>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() =>
                            setModalState({ book, mode: "checkout" })
                          }
                          className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-3 py-3 text-sm font-extrabold text-[#0F172A] shadow-md shadow-amber-500/20 transition hover:brightness-105"
                        >
                          <Smartphone className="h-4 w-4 shrink-0" />
                          Buy Now — ৳{book.priceBdt}
                        </button>
                        <button
                          type="button"
                          onClick={() => setTocBook(book)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-3 text-sm font-bold text-[#0F172A] transition hover:border-[#06B6D4] hover:bg-[#E0F2FE]/50 hover:text-[#0369A1]"
                        >
                          <ListChecks className="h-4 w-4 text-[#0284C7]" />
                          Preview TOC
                        </button>
                      </div>
                      <a
                        href={getGumroadUrl(book)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                      >
                        <Globe className="h-3.5 w-3.5 text-[#0284C7]" />
                        Buy Internationally (Card / PayPal • ${book.priceUsd})
                      </a>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setModalState({ book, mode: "waitlist" })
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8] bg-[#E0F2FE] px-3 py-2.5 text-xs font-semibold text-[#0369A1] transition hover:bg-[#BAE6FD]"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        Notify Me
                      </button>
                      <button
                        type="button"
                        onClick={() => setTocBook(book)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Syllabus
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Full-Stack SQA Bundle Card (Deep Navy + Electric Cyan + Amber Gold) */}
      {bundleBook && (
        <div className="relative mt-10 overflow-hidden rounded-3xl border border-[#06B6D4]/40 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-6 sm:p-10 shadow-2xl">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#06B6D4]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#F59E0B]/15 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3.5 lg:max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 px-3 py-1 font-mono text-xs font-bold text-[#34D399]">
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-4 py-3 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/25 transition hover:brightness-105"
                >
                  <Bell className="h-4 w-4" />
                  Notify Me on Launch
                </button>
                <button
                  type="button"
                  onClick={() => setTocBook(bundleBook)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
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
        seriesBooks={ebooks.filter((b) => b.status !== "bundle")}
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
