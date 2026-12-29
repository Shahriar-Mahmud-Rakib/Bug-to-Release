import {
  BookOpen,
  CheckSquare,
  FileText,
  ShieldCheck,
  Terminal,
} from "lucide-react";

export type FreeCategory =
  | "Interview Prep"
  | "Checklists"
  | "API & DevTools"
  | "QA Guide";

interface CoverPalette {
  bgGradient: string;
  spineColor: string;
  badgeBg: string;
  badgeText: string;
  accentColor: string;
  icon: "book" | "check" | "terminal" | "shield";
}

const PALETTES: CoverPalette[] = [
  {
    bgGradient: "from-[#1E1B4B] via-[#3730A3] to-[#0F172A]",
    spineColor: "bg-[#4F46E5]",
    badgeBg: "bg-[#EEF2FF]/15 border-[#818CF8]/40",
    badgeText: "text-[#C7D2FE]",
    accentColor: "text-[#A5B4FC]",
    icon: "book",
  },
  {
    bgGradient: "from-[#064E3B] via-[#047857] to-[#0F172A]",
    spineColor: "bg-[#10B981]",
    badgeBg: "bg-[#ECFDF5]/15 border-[#34D399]/40",
    badgeText: "text-[#6EE7B7]",
    accentColor: "text-[#34D399]",
    icon: "check",
  },
  {
    bgGradient: "from-[#0C4A6E] via-[#0369A1] to-[#0F172A]",
    spineColor: "bg-[#0284C7]",
    badgeBg: "bg-[#E0F2FE]/15 border-[#38BDF8]/40",
    badgeText: "text-[#7DD3FC]",
    accentColor: "text-[#38BDF8]",
    icon: "terminal",
  },
  {
    bgGradient: "from-[#7C2D12] via-[#B45309] to-[#0F172A]",
    spineColor: "bg-[#D97706]",
    badgeBg: "bg-[#FEF3C7]/15 border-[#FBBF24]/40",
    badgeText: "text-[#FDE68A]",
    accentColor: "text-[#FBBF24]",
    icon: "shield",
  },
  {
    bgGradient: "from-[#4C1D95] via-[#6D28D9] to-[#0F172A]",
    spineColor: "bg-[#7C3AED]",
    badgeBg: "bg-[#F5F3FF]/15 border-[#C4B5FD]/40",
    badgeText: "text-[#DDD6FE]",
    accentColor: "text-[#C4B5FD]",
    icon: "book",
  },
];

function hashTitle(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) >>> 0;
  }
  return h;
}

function getPalette(category: FreeCategory): CoverPalette {
  if (category === "Interview Prep") return PALETTES[0];
  if (category === "Checklists") return PALETTES[1];
  if (category === "API & DevTools") return PALETTES[2];
  return PALETTES[3];
}

function CoverIcon({ kind }: { kind: CoverPalette["icon"] }) {
  switch (kind) {
    case "check":
      return <CheckSquare className="h-4 w-4" />;
    case "terminal":
      return <Terminal className="h-4 w-4" />;
    case "shield":
      return <ShieldCheck className="h-4 w-4" />;
    default:
      return <BookOpen className="h-4 w-4" />;
  }
}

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
  const style = getPalette(category);
  const patternId = `grid-${hashTitle(title + category)}`;

  return (
    <div
      className={`relative mx-auto w-full min-w-0 ${
        compact ? "max-w-full" : "max-w-[330px]"
      }`}
    >
      <div className="relative flex w-full overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
        {/* Book Spine */}
        <div
          className={`w-3 shrink-0 ${style.spineColor} shadow-inner`}
          aria-hidden="true"
        />

        {/* Cover Face */}
        <div
          className={`relative flex min-w-0 flex-1 flex-col justify-between bg-gradient-to-br ${
            style.bgGradient
          } ${compact ? "min-h-[188px] p-4" : "p-6 sm:p-7"} text-white`}
        >
          {/* Subtle SVG grid pattern */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id={patternId}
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
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>

          <div className="relative z-10 flex flex-1 flex-col justify-between gap-3">
            {/* Top Badges Row */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${style.badgeBg} ${style.badgeText}`}
              >
                {category}
              </span>
              <span className="shrink-0 rounded-full bg-[#10B981] px-2 py-0.5 font-mono text-[9px] font-extrabold tracking-wide text-white shadow-xs">
                FREE PDF
              </span>
            </div>

            {/* Icon + Wrapped Title */}
            <div className="min-w-0 space-y-2">
              <div
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ${style.accentColor}`}
              >
                <CoverIcon kind={style.icon} />
              </div>
              <h3
                className={`break-words font-extrabold leading-snug text-white ${
                  compact ? "line-clamp-3 text-sm sm:text-base" : "text-xl sm:text-2xl"
                }`}
              >
                {title}
              </h3>
            </div>

            {/* Bottom Filename + Brand */}
            <div className="flex min-w-0 items-center justify-between gap-2 border-t border-white/15 pt-2.5">
              <span className="inline-flex min-w-0 flex-1 items-center gap-1 font-mono text-[9px] text-slate-300">
                <FileText className="h-3 w-3 shrink-0" />
                <span className="truncate">{fileName}</span>
              </span>
              <span className="shrink-0 font-mono text-[9px] font-bold text-slate-300">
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
