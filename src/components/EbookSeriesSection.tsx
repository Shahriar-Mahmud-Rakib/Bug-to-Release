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
} from "lucide-react";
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
      <div className="grid gap-6 lg:grid-cols-3">
        {individualBooks.map((book) => {
          const isAvailable = book.status === "available";
          return (
            <div
              key={book.id}
              className={`relative flex flex-col rounded-2xl border p-6 shadow-sm transition ${
                isAvailable
                  ? "border-[#FACC15] bg-[#FEFCE8]"
                  : "border-[#E2E8F0] bg-white"
              }`}
            >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-xs font-medium ${
                    isAvailable ? "text-[#713F12]" : "text-[#64748B]"
                  }`}
                >
                  {book.seriesLabel}
                </span>
                {isAvailable ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                    {book.badge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0369A1]">
                    <Clock className="h-3 w-3 text-[#0284C7]" />
                    {book.badge}
                  </span>
                )}
              </div>

              {/* Title & Subtitle */}
              <h3 className="mt-4 text-xl font-bold text-[#0F172A] leading-snug">
                {book.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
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

              {/* Pricing */}
              <div
                className={`mt-6 rounded-xl border p-4 ${
                  isAvailable
                    ? "border-[#FDE047] bg-white"
                    : "border-[#E2E8F0] bg-[#F8FAFC]"
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-2xl font-bold text-[#0F172A]">
                      ৳{book.priceBdt}
                    </span>
                    {book.originalPriceBdt && (
                      <span className="ml-2 text-xs text-[#64748B] line-through">
                        ৳{book.originalPriceBdt}
                      </span>
                    )}
                    <span className="ml-1.5 font-mono text-xs text-[#64748B]">
                      BDT
                    </span>
                  </div>
                  <div className="text-right font-mono text-xs text-[#64748B]">
                    <span className="text-[#0F172A] font-semibold">
                      ${book.priceUsd}
                    </span>{" "}
                    USD
                  </div>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                  {book.pages} • {book.format}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-5 space-y-2.5">
                {isAvailable ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setModalState({ book, mode: "checkout" })
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
                    >
                      <Smartphone className="h-4 w-4" />
                      Buy with bKash / Rocket
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={getGumroadUrl(book)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                      >
                        <Globe className="h-3.5 w-3.5 text-[#0284C7]" />
                        Card / PayPal
                      </a>
                      <button
                        type="button"
                        onClick={() => setTocBook(book)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] transition hover:border-[#15803D] hover:text-[#15803D]"
                      >
                        <ListChecks className="h-3.5 w-3.5 text-[#15803D]" />
                        Preview TOC
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setModalState({ book, mode: "waitlist" })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-2.5 text-xs font-semibold text-[#0369A1] transition hover:bg-[#BAE6FD]"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      Notify Me
                    </button>
                    <button
                      type="button"
                      onClick={() => setTocBook(book)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs font-medium text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Syllabus
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Full-Stack SQA Bundle Card (Soft Yellow Highlight) */}
      {bundleBook && (
        <div className="mt-8 rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 lg:max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] px-3 py-1 font-mono text-xs font-bold text-[#15803D]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {bundleBook.badge}
                </span>
                <span className="font-mono text-xs font-semibold text-[#713F12]">
                  {bundleBook.seriesLabel}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
                {bundleBook.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#334155]">
                {bundleBook.description}
              </p>
              <div className="grid gap-2 pt-2 sm:grid-cols-2">
                {bundleBook.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-start gap-2 text-xs font-medium text-[#0F172A]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col rounded-2xl border border-[#FDE047] bg-white p-6 shadow-sm lg:w-80">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-extrabold text-[#0F172A]">
                    ৳{bundleBook.priceBdt}
                  </span>
                  {bundleBook.originalPriceBdt && (
                    <span className="ml-2 text-sm text-[#64748B] line-through">
                      ৳{bundleBook.originalPriceBdt}
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-[#64748B]">
                  ${bundleBook.priceUsd} USD
                </span>
              </div>
              <p className="mt-1 font-mono text-xs font-semibold text-[#15803D]">
                Save 30% on all 3 books + templates
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({ book: bundleBook, mode: "checkout" })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
                >
                  <Smartphone className="h-4 w-4" />
                  Get Bundle (bKash / Rocket)
                </button>
                <a
                  href={gumroadBundleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-xs font-medium text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <Globe className="h-3.5 w-3.5 text-[#0284C7]" />
                  Buy Internationally (Card / PayPal)
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <TocModal
        book={tocBook}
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
