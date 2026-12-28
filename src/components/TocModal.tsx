"use client";

import { ArrowLeft, X, BookOpen, CheckCircle2 } from "lucide-react";
import type { EbookItem } from "@/lib/config";

interface TocModalProps {
  book: EbookItem | null;
  seriesBooks?: EbookItem[];
  onClose: () => void;
  onBuyClick?: (book: EbookItem) => void;
}

export function TocModal({
  book,
  seriesBooks = [],
  onClose,
  onBuyClick,
}: TocModalProps) {
  if (!book) return null;

  const isBundle = book.status === "bundle" && seriesBooks.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="toc-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Table of Contents"
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[#64748B] transition hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-medium text-[#0369A1]">
            <BookOpen className="h-3.5 w-3.5" />
            Table of Contents
          </span>
          <h3
            id="toc-modal-title"
            className="mt-3 text-xl font-bold text-[#0F172A] sm:text-2xl"
          >
            {book.title}
          </h3>
          <p className="mt-1 text-sm text-[#334155]">{book.subtitle}</p>
        </div>

        <div className="mt-6 space-y-5">
          {isBundle ? (
            seriesBooks.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0369A1]">
                    Book 0{idx + 1} • {item.seriesLabel}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      item.status === "available"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEF9C3] text-[#854D0E]"
                    }`}
                  >
                    {item.status === "available"
                      ? "Available Now"
                      : "Upcoming Release"}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-extrabold text-[#0F172A]">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                  {item.pages && (
                    <p className="mt-1 font-mono text-[11px] font-semibold text-[#0284C7]">
                      {item.format} • {item.pages}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 pt-1">
                  {item.chapters.map((chapter) => (
                    <div
                      key={`${item.id}-${chapter.number}`}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#E0F2FE] font-mono text-[11px] font-bold text-[#0369A1]">
                          {chapter.number}
                        </span>
                        <h5 className="text-xs font-bold text-[#0F172A]">
                          {chapter.title}
                        </h5>
                      </div>
                      <ul className="mt-2 space-y-1 pl-8">
                        {chapter.topics.map((topic) => (
                          <li
                            key={topic}
                            className="flex items-start gap-1.5 text-xs text-[#334155]"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            book.chapters.map((chapter) => (
              <div
                key={chapter.number}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E0F2FE] font-mono text-xs font-bold text-[#0369A1]">
                    {chapter.number}
                  </span>
                  <h4 className="font-semibold text-[#0F172A]">
                    {chapter.title}
                  </h4>
                </div>
                <ul className="mt-3 space-y-1.5 pl-10">
                  {chapter.topics.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-start gap-2 text-sm text-[#334155]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <div className="text-sm text-[#64748B]">
            Format:{" "}
            <span className="font-medium text-[#0F172A]">{book.format}</span>
          </div>
          {onBuyClick && book.status === "available" && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onBuyClick(book);
              }}
              className="rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
            >
              Get This E-Book (৳{book.priceBdt})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
