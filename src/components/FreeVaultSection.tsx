"use client";

import { useState } from "react";
import { CheckCircle2, Download, FileCheck2, Sparkles } from "lucide-react";
import type { FreeResourceItem } from "@/lib/catalog";
import { ChecklistTabletMockup } from "@/components/VisualGraphics";
import { FreeVaultForm } from "@/components/FreeVaultForm";

interface FreeVaultSectionProps {
  resources: FreeResourceItem[];
}

export function FreeVaultSection({ resources }: FreeVaultSectionProps) {
  const [selectedId, setSelectedId] = useState(resources[0]?.id ?? "");
  const [unlocked, setUnlocked] = useState(false);

  const selected =
    resources.find((r) => r.id === selectedId) ?? resources[0];

  if (!selected) return null;

  return (
    <div className="rounded-3xl border border-[#FACC15] bg-gradient-to-br from-[#FEFCE8] via-white to-[#FEF9C3]/60 p-5 sm:p-12 shadow-lg shadow-amber-500/10">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" />
              Free QA Vault ({resources.length} Free PDFs)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold text-[#0369A1]">
              {selected.fileName}
            </span>
          </div>

          {resources.length > 1 && (
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Choose a Free Resource to Preview &amp; Download:
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {resources.map((item) => {
                  const active = item.id === selected.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                        active
                          ? "border-[#0284C7] bg-[#E0F2FE] text-[#0F172A] shadow-xs"
                          : "border-[#E2E8F0] bg-white text-[#334155] hover:border-[#38BDF8]"
                      }`}
                    >
                      <span className="line-clamp-2">{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            {selected.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
            {selected.subtitle}
          </p>

          <div className="grid gap-2 rounded-2xl border border-[#FDE047] bg-white/90 p-4 text-xs font-medium text-[#0F172A] sm:grid-cols-2">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              100% Free Instant PDF Access
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              Real-World SQA Scenarios
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
              Bangla &amp; English QA Guides
            </span>
            <span className="inline-flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
              Download Any or All PDFs
            </span>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6 space-y-6">
          <ChecklistTabletMockup
            fileName={selected.fileName}
            title={selected.title}
          />
          <div className="rounded-2xl border border-[#FDE047] bg-white p-4 sm:p-6 shadow-md">
            {unlocked ? (
              <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803D]" />
                  <div>
                    <h4 className="text-base font-bold text-[#0F172A]">
                      Free QA Vault Unlocked!
                    </h4>
                    <p className="text-xs text-[#334155]">
                      Download whichever PDF you need below:
                    </p>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {resources.map((item) => (
                    <a
                      key={item.id}
                      href={item.downloadUrl}
                      download={item.fileName}
                      className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#15803D] px-4 py-3 text-xs font-bold text-white transition hover:brightness-110"
                    >
                      <span className="truncate">{item.title}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1">
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <FreeVaultForm
                resourceTitle={selected.title}
                downloadPath={selected.downloadUrl}
                fileName={selected.fileName}
                onUnlocked={() => setUnlocked(true)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
