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
  bkashNumber: string;
  rocketNumber: string;
  gumroadBook1Url: string;
  gumroadBundleUrl: string;
  compact?: boolean;
}

export function EbookSeriesSection({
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

  const individualBooks = EBOOKS.filter((b) => b.status !== "bundle");
  const bundleBook = EBOOKS.find((b) => b.status === "bundle");

  function getGumroadUrl(book: EbookItem): string {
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
              className={`relative flex flex-col rounded-2xl border p-6 transition ${
                isAvailable
                  ? "border-[#6366F1]/50 bg-[#111827] shadow-xl shadow-[#7C3AED]/10"
                  : "border-[#1F2937] bg-[#111827]/75"
              }`}
            >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-gray-400">
                  {book.seriesLabel}
                </span>
                {isAvailable ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/30 bg-[#10B981]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#10B981]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    {book.badge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#1F2937] bg-[#0B0F19] px-2.5 py-0.5 font-mono text-[11px] text-gray-400">
                    <Clock className="h-3 w-3 text-[#818CF8]" />
                    {book.badge}
                  </span>
                )}
              </div>

              {/* Title & Subtitle */}
              <h3 className="mt-4 text-xl font-bold text-white leading-snug">
                {book.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">
                {compact ? book.subtitle : book.description}
              </p>

              {/* Highlights */}
              <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#1F2937] pt-5">
                {book.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-gray-300"
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isAvailable ? "text-[#10B981]" : "text-[#818CF8]"
                      }`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Pricing */}
              <div className="mt-6 rounded-xl border border-[#1F2937] bg-[#0B0F19] p-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-2xl font-bold text-white">
                      ৳{book.priceBdt}
                    </span>
                    {book.originalPriceBdt && (
                      <span className="ml-2 text-xs text-gray-500 line-through">
                        ৳{book.originalPriceBdt}
                      </span>
                    )}
                    <span className="ml-1.5 font-mono text-xs text-gray-400">
                      BDT
                    </span>
                  </div>
                  <div className="text-right font-mono text-xs text-gray-400">
                    <span className="text-gray-200 font-semibold">
                      ${book.priceUsd}
                    </span>{" "}
                    USD
                  </div>
                </div>
                <p className="mt-1 font-mono text-[11px] text-gray-500">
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
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/20 transition hover:brightness-110"
                    >
                      <Smartphone className="h-4 w-4" />
                      Buy with bKash / Rocket
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={getGumroadUrl(book)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-2 text-xs font-medium text-gray-200 transition hover:border-[#6366F1] hover:text-white"
                      >
                        <Globe className="h-3.5 w-3.5 text-[#818CF8]" />
                        Card / PayPal
                      </a>
                      <button
                        type="button"
                        onClick={() => setTocBook(book)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-2 text-xs font-medium text-gray-200 transition hover:border-[#6366F1] hover:text-white"
                      >
                        <ListChecks className="h-3.5 w-3.5 text-[#10B981]" />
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
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/15 px-3 py-2.5 text-xs font-semibold text-[#C4B5FD] transition hover:bg-[#6366F1]/25"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      Notify Me
                    </button>
                    <button
                      type="button"
                      onClick={() => setTocBook(book)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-2.5 text-xs font-medium text-gray-300 transition hover:border-[#6366F1] hover:text-white"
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

      {/* Complete Full-Stack SQA Bundle Card */}
      {bundleBook && (
        <div className="mt-8 rounded-2xl border border-[#7C3AED]/40 bg-gradient-to-br from-[#111827] via-[#13172B] to-[#1E1B4B]/40 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 lg:max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-3 py-1 font-mono text-xs font-bold text-[#10B981]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {bundleBook.badge}
                </span>
                <span className="font-mono text-xs text-[#A78BFA]">
                  {bundleBook.seriesLabel}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white sm:text-3xl">
                {bundleBook.title}
              </h3>
              <p className="text-sm leading-relaxed text-gray-300">
                {bundleBook.description}
              </p>
              <div className="grid gap-2 pt-2 sm:grid-cols-2">
                {bundleBook.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-start gap-2 text-xs text-gray-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col rounded-2xl border border-[#1F2937] bg-[#0B0F19]/90 p-6 lg:w-80">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-extrabold text-white">
                    ৳{bundleBook.priceBdt}
                  </span>
                  {bundleBook.originalPriceBdt && (
                    <span className="ml-2 text-sm text-gray-500 line-through">
                      ৳{bundleBook.originalPriceBdt}
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-gray-400">
                  ${bundleBook.priceUsd} USD
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-[#10B981]">
                Save 30% on all 3 books + templates
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({ book: bundleBook, mode: "checkout" })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:brightness-110"
                >
                  <Smartphone className="h-4 w-4" />
                  Get Bundle (bKash / Rocket)
                </button>
                <a
                  href={gumroadBundleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#1F2937] bg-[#111827] px-4 py-2.5 text-xs font-medium text-gray-200 transition hover:border-[#6366F1] hover:text-white"
                >
                  <Globe className="h-3.5 w-3.5 text-[#818CF8]" />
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
        mode={modalState.mode}
        bkashNumber={bkashNumber}
        rocketNumber={rocketNumber}
        onClose={() => setModalState({ book: null, mode: "checkout" })}
      />
    </>
  );
}

