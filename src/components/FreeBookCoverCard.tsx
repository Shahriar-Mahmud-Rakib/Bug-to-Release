import { BookOpen, FileText } from "lucide-react";

export type FreeCategory =
  | "Interview Prep"
  | "Checklists"
  | "API & DevTools"
  | "QA Guide";

const CATEGORY_STYLES: Record<
  FreeCategory,
  {
    bgGradient: string;
    spineColor: string;
    badgeBg: string;
    badgeText: string;
    accentColor: string;
  }
> = {
  "Interview Prep": {
    bgGradient: "from-[#1E1B4B] via-[#312E81] to-[#0F172A]",
    spineColor: "bg-[#4338CA]",
    badgeBg: "bg-[#EEF2FF]/15 border-[#818CF8]/40",
    badgeText: "text-[#C7D2FE]",
    accentColor: "text-[#A5B4FC]",
  },
  Checklists: {
    bgGradient: "from-[#064E3B] via-[#065F46] to-[#0F172A]",
    spineColor: "bg-[#059669]",
    badgeBg: "bg-[#ECFDF5]/15 border-[#34D399]/40",
    badgeText: "text-[#6EE7B7]",
    accentColor: "text-[#34D399]",
  },
  "API & DevTools": {
    bgGradient: "from-[#0C4A6E] via-[#075985] to-[#0F172A]",
    spineColor: "bg-[#0284C7]",
    badgeBg: "bg-[#E0F2FE]/15 border-[#38BDF8]/40",
    badgeText: "text-[#7DD3FC]",
    accentColor: "text-[#38BDF8]",
  },
  "QA Guide": {
    bgGradient: "from-[#451A03] via-[#78350F] to-[#0F172A]",
    spineColor: "bg-[#D97706]",
    badgeBg: "bg-[#FEF3C7]/15 border-[#FBBF24]/40",
    badgeText: "text-[#FDE68A]",
    accentColor: "text-[#FBBF24]",
  },
};

interface FreeBookCoverCardProps {
  title: string;
  category: FreeCategory;
  fileName: string;
  compact?: boolean;
}

export function FreeBookCoverCard({
  title,
  category,
  fileName,
  compact = false,
}: FreeBookCoverCardProps) {
  const style = CATEGORY_STYLES[category] ?? CATEGORY_STYLES["Checklists"];

  return (
    <div
      className={`relative mx-auto w-full ${
        compact ? "max-w-full" : "max-w-[330px]"
      }`}
    >
      <div className="relative flex overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
        {/* Book Spine */}
        <div
          className={`w-3.5 shrink-0 ${style.spineColor} shadow-inner`}
          aria-hidden="true"
        />

        {/* Cover Face */}
        <div
          className={`relative flex-1 bg-gradient-to-br ${style.bgGradient} ${
            compact ? "p-5" : "p-6 sm:p-7"
          } text-white`}
        >
          {/* Subtle SVG grid pattern */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id={`grid-${category.replace(/\W+/g, "")}`}
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill={`url(#grid-${category.replace(/\W+/g, "")})`}
            />
          </svg>

          <div className="relative z-10 flex h-full flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${style.badgeBg} ${style.badgeText}`}
              >
                {category}
              </span>
              <span className="rounded-full bg-[#10B981] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-wide text-white shadow-xs">
                FREE PDF
              </span>
            </div>

            <div className="space-y-3">
              <div
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ${style.accentColor}`}
              >
                <BookOpen className="h-5 w-5" />
              </div>
              <h3
                className={`font-extrabold leading-snug text-white ${
                  compact ? "line-clamp-2 text-lg" : "text-xl sm:text-2xl"
                }`}
              >
                {title}
              </h3>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-3">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] text-slate-300">
                <FileText className="h-3 w-3 shrink-0" />
                <span className="truncate">{fileName}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] font-bold text-slate-300">
                &lt; BTR /&gt;
              </span>
            </div>
          </div>
        </div>

        {/* Page Thickness Edge */}
        <div
          className="w-1.5 shrink-0 bg-gradient-to-b from-slate-100 via-slate-300 to-slate-200"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

