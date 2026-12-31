"use client";

import { useState } from "react";
import {
  Download,
  ArrowRight,
  X,
  BookOpen,
  ExternalLink,
  Maximize2,
  Minimize2,
} from "lucide-react";
import type { EbookItem } from "@/lib/config";

interface SampleReaderModalProps {
  book: EbookItem | null;
  onClose: () => void;
  onUnlockFull: (book: EbookItem) => void;
}

const SAMPLE_PDF_URL = "/samples/the-first-bug-sample.pdf";

export function SampleReaderModal({
  book,
  onClose,
  onUnlockFull,
}: SampleReaderModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!book) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs ${
        isFullscreen ? "p-0" : "p-2 sm:p-4"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-reader-title"
      onClick={onClose}
    >
      <div
        className={`flex flex-col overflow-hidden border border-[#CBD5E1] bg-white shadow-2xl transition-all ${
          isFullscreen
            ? "h-screen w-screen rounded-none border-0"
            : "h-[94vh] w-full max-w-5xl rounded-2xl sm:rounded-3xl"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#0F172A] px-4 py-2.5 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#06B6D4]/20 text-[#22D3EE]">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="sample-reader-title"
                className="truncate text-xs font-extrabold text-white sm:text-sm"
              >
                The First Bug — Free Sample Edition
              </h2>
              <p className="text-[11px] text-slate-300">
                First 12 Pages Preview
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={SAMPLE_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in new browser tab"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span className="hidden md:inline">New Tab</span>
            </a>
            <a
              href={SAMPLE_PDF_URL}
              download="The-First-Bug-Free-Sample.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:px-3"
            >
              <Download className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span className="hidden sm:inline">Download Sample PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
              title={isFullscreen ? "Exit full screen" : "Full screen"}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/20 hover:text-white"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? "Exit Full" : "Full Page"}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sample reader"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-slate-200 transition hover:bg-rose-500/80 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer (#view=Fit shows full page cleanly) */}
        <div className="relative flex-1 bg-slate-100">
          <iframe
            src={`${SAMPLE_PDF_URL}#toolbar=1&view=Fit`}
            title="The First Bug — Free Sample Reader"
            className="h-full w-full border-0"
          />
        </div>

        {/* Sticky Bottom Conversion Bar */}
        <div className="flex shrink-0 flex-col items-center justify-between gap-2 border-t border-[#E2E8F0] bg-gradient-to-r from-[#FEFCE8] via-white to-[#F0F9FF] px-4 py-2.5 sm:flex-row sm:px-6">
          <p className="text-center text-xs font-semibold text-[#334155] sm:text-left">
            Enjoying the sample? Get all{" "}
            <strong className="text-[#0F172A]">114 pages</strong> +{" "}
            <strong className="text-[#0F172A]">10/day AI Mentor</strong> +{" "}
            <strong className="text-[#0F172A]">Days 6–30 Track</strong>.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onUnlockFull(book);
            }}
            className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 py-2 text-xs font-extrabold text-[#0F172A] shadow-md transition hover:brightness-105 sm:w-auto sm:text-sm"
          >
            <span>
              Continue Reading — Unlock Full 114-Page Playbook (৳
              {book.priceBdt})
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
