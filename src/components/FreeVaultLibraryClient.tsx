"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Download,
  FileText,
  Search,
  Sparkles,
} from "lucide-react";
import type { FreeResourceItem } from "@/lib/catalog";
import {
  FreeResourceLeadModal,
  getFreeResourceCategory,
} from "@/components/FreeResourceLeadModal";

interface FreeVaultLibraryClientProps {
  resources: FreeResourceItem[];
}

const CATEGORIES = [
  "All",
  "Interview Prep",
  "Checklists",
  "API & Tools",
] as const;

export function FreeVaultLibraryClient({
  resources,
}: FreeVaultLibraryClientProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [modalResource, setModalResource] = useState<FreeResourceItem | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((item) => {
      const cat = getFreeResourceCategory(item);
      if (selectedCategory !== "All" && cat !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q)
      );
    });
  }, [resources, selectedCategory, query]);

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>

      {/* Hero Header */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#1E293B] p-6 text-white shadow-lg sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3.5 py-1 font-mono text-xs font-semibold text-[#22D3EE]">
          <Sparkles className="h-3.5 w-3.5" />
          Free QA Vault ({resources.length}{" "}
          {resources.length === 1 ? "Resource" : "Resources"})
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Free SQA Checklists, Guides &amp; Interview Vault
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Practical, zero-fluff QA PDFs you can download instantly. Unlock once
          and download any resource in 1 click.
        </p>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#0284C7] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#38BDF8] hover:text-[#0284C7]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search free PDFs..."
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-4 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      {/* Resource Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-12 text-center space-y-2">
          <p className="text-base font-bold text-[#0F172A]">
            No matching free resources found.
          </p>
          <p className="text-xs text-[#64748B]">
            Try clearing your search or selecting &ldquo;All&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const cat = getFreeResourceCategory(item);
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#38BDF8] hover:shadow-lg"
              >
                {/* Book-style Header */}
                <div className="relative bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-6 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
                      {cat}
                    </span>
                    <span className="rounded-full bg-[#10B981]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#34D399]">
                      FREE PDF
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-600 bg-slate-800/80 text-[#38BDF8] shadow-inner">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <h2 className="line-clamp-2 text-lg font-extrabold leading-snug">
                      {item.title}
                    </h2>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-[#334155]">
                      {item.subtitle}
                    </p>
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] text-[#64748B]">
                      <FileText className="h-3.5 w-3.5 text-[#0284C7]" />
                      <span className="truncate max-w-[220px]">
                        {item.fileName}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalResource(item)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
                  >
                    <Download className="h-4 w-4" />
                    Get Free PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FreeResourceLeadModal
        resource={modalResource}
        onClose={() => setModalResource(null)}
      />
    </div>
  );
}

