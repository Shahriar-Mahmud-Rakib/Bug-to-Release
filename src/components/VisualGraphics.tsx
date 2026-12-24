import {
  Bug,
  CheckCircle2,
  Code2,
  Lock,
  Rocket,
  ShieldCheck,
  Smartphone,
  Terminal,
  Zap,
} from "lucide-react";

export function HeroPipelineIllustration() {
  return (
    <div className="relative mx-auto max-w-lg">
      {/* Ambient Sky & Yellow Glow */}
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-[#BAE6FD]/70 via-[#E0F2FE]/60 to-[#FEF08A]/70 blur-2xl" />

      {/* Main SaaS Showcase Frame */}
      <div className="relative overflow-hidden rounded-3xl border border-[#BAE6FD] bg-white shadow-2xl shadow-sky-900/10">
        {/* Top Window Chrome */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-gradient-to-r from-[#F0F9FF] via-white to-[#FEFCE8] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FACC15]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            <span className="ml-2 font-mono text-xs font-bold text-[#0369A1]">
              sqa-release-pipeline.ts
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#15803D]" />
            ALL CHECKS PASS
          </span>
        </div>

        {/* Visual Pipeline Diagram */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex flex-col items-center rounded-xl border border-[#FACC15] bg-[#FEFCE8] p-2.5 text-center">
              <Bug className="h-5 w-5 text-[#713F12]" />
              <span className="mt-1 font-mono text-[10px] font-bold text-[#713F12]">
                1. Hunt Bugs
              </span>
            </div>
            <div className="flex flex-col items-center rounded-xl border border-[#BAE6FD] bg-[#E0F2FE] p-2.5 text-center">
              <Terminal className="h-5 w-5 text-[#0284C7]" />
              <span className="mt-1 font-mono text-[10px] font-bold text-[#0369A1]">
                2. Verify API
              </span>
            </div>
            <div className="flex flex-col items-center rounded-xl border border-[#86EFAC] bg-[#DCFCE7] p-2.5 text-center">
              <Rocket className="h-5 w-5 text-[#15803D]" />
              <span className="mt-1 font-mono text-[10px] font-bold text-[#15803D]">
                3. Ship Safe
              </span>
            </div>
          </div>

          {/* Live Test Assertion Mockup */}
          <div className="rounded-2xl bg-[#0F172A] p-4 font-mono text-[11px] leading-relaxed text-slate-200 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-2 text-[10px] text-slate-400">
              <span>Postman &amp; DevTools Suite</span>
              <span className="text-emerald-400">98ms • 200 OK</span>
            </div>
            <div className="mt-2.5 space-y-1">
              <p>
                <span className="text-emerald-400">✓</span>{" "}
                <span className="text-sky-300">pm.response</span>.to.have.status(200)
              </p>
              <p>
                <span className="text-emerald-400">✓</span>{" "}
                <span className="text-amber-300">Network</span>: 0 failed XHR / CORS
              </p>
              <p>
                <span className="text-emerald-400">✓</span>{" "}
                <span className="text-sky-300">Mobile QA</span>: Offline &amp; Call Resume
              </p>
            </div>
          </div>

          {/* Featured Book 1 Preview Strip */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#FACC15] bg-gradient-to-r from-[#FEFCE8] to-[#FEF9C3]/70 p-3.5">
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#713F12]">
                Book 01 • Available Now
              </span>
              <p className="truncate text-sm font-extrabold text-[#0F172A]">
                Practical Manual QA, API &amp; DevTools
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-[#0284C7] px-3 py-1.5 font-mono text-xs font-bold text-white shadow-xs">
              ৳199
            </span>
          </div>
        </div>
      </div>

      {/* Floating Metric Pill Bottom-Left */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-white px-3 py-1.5 text-xs font-semibold text-[#0369A1] shadow-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0284C7]" />
          Zero-Flake Playbooks
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] shadow-sm">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Instant PDF + Templates
        </span>
      </div>
    </div>
  );
}

export function BookCoverArt({
  title,
  seriesLabel,
  isAvailable,
  editionIndex,
}: {
  title: string;
  seriesLabel: string;
  isAvailable: boolean;
  editionIndex: number;
}) {
  const gradients = [
    "from-[#0284C7] via-[#0369A1] to-[#0EA5E9]",
    "from-[#0369A1] via-[#1E40AF] to-[#0284C7]",
    "from-[#0F766E] via-[#0284C7] to-[#0369A1]",
  ];
  const gradient = gradients[editionIndex % gradients.length];

  return (
    <div className="relative flex items-center justify-center overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-br from-[#F0F9FF] via-white to-[#FEFCE8] px-6 py-7">
      {/* Subtle geometric background rings */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-[#BAE6FD]/70" />
      <div className="pointer-events-none absolute -left-6 -bottom-6 h-24 w-24 rounded-full bg-[#FEF08A]/50 blur-xl" />

      {/* 3D Book Mockup */}
      <div className="relative flex transition-transform duration-300 group-hover:scale-[1.03] group-hover:-rotate-1">
        {/* Book Spine */}
        <div className="w-3 rounded-l-md bg-[#0F172A]/90 shadow-inner" />
        {/* Book Front Cover */}
        <div
          className={`relative flex h-44 w-36 flex-col justify-between rounded-r-xl bg-gradient-to-br ${gradient} p-3.5 text-white shadow-xl shadow-sky-900/20`}
        >
          <div className="flex items-center justify-between">
            <span className="rounded bg-[#FEF08A] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0F172A]">
              ED. 0{editionIndex + 1}
            </span>
            {isAvailable ? (
              <span className="h-2 w-2 rounded-full bg-[#4ADE80] ring-2 ring-[#4ADE80]/30" />
            ) : (
              <Lock className="h-3 w-3 text-sky-200" />
            )}
          </div>

          <div className="space-y-1">
            <p className="font-mono text-[8px] uppercase tracking-wider text-sky-200">
              {seriesLabel}
            </p>
            <p className="line-clamp-4 text-xs font-extrabold leading-tight text-white">
              {title}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/20 pt-2">
            <span className="font-mono text-[9px] font-semibold text-[#FEF08A]">
              &lt; Bug to Release /&gt;
            </span>
          </div>
        </div>
        {/* Page edges */}
        <div className="my-1 w-1.5 rounded-r-sm border-y border-r border-slate-300 bg-slate-100" />
      </div>
    </div>
  );
}

export function ChecklistTabletMockup({
  fileName,
  title,
}: {
  fileName: string;
  title: string;
}) {
  return (
    <div className="relative mx-auto max-w-sm">
      <div className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#FEF08A]/80 via-[#BAE6FD]/60 to-[#DCFCE7]/70 blur-xl" />
      <div className="relative rounded-2xl border border-[#FACC15] bg-white p-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E0F2FE]">
              <Smartphone className="h-4 w-4 text-[#0284C7]" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold text-[#0369A1]">
                {fileName}
              </p>
              <p className="text-xs font-bold text-[#0F172A] line-clamp-1">
                {title}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
            FREE PDF
          </span>
        </div>

        <div className="mt-3.5 space-y-2 text-xs">
          {[
            "Wi-Fi ↔ 4G ↔ Airplane Mode Recovery",
            "Incoming Call & Push Interrupt Resume",
            "Permissions (Allow / Deny / Don't Ask)",
            "Memory Leak, Cold Start & Store Sign-Off",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[#334155]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              <span className="truncate font-medium">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BlogCategoryCover({ category }: { category: string }) {
  const config: Record<
    string,
    { bg: string; icon: typeof Bug; label: string }
  > = {
    "Manual QA": {
      bg: "from-[#0284C7] to-[#0EA5E9]",
      icon: Bug,
      label: "MANUAL QA & DEVTOOLS",
    },
    "API Testing": {
      bg: "from-[#0369A1] to-[#2563EB]",
      icon: Code2,
      label: "API & POSTMAN ASSERTIONS",
    },
    Automation: {
      bg: "from-[#0F766E] to-[#0284C7]",
      icon: Zap,
      label: "TEST AUTOMATION & CI",
    },
    Security: {
      bg: "from-[#B45309] to-[#D97706]",
      icon: ShieldCheck,
      label: "SECURITY & OWASP",
    },
    Career: {
      bg: "from-[#15803D] to-[#0EA5E9]",
      icon: Terminal,
      label: "SQA PLAYBOOK & CAREER",
    },
  };

  const item = config[category] || config["Manual QA"];
  const Icon = item.icon;

  return (
    <div
      className={`relative flex h-36 w-full items-center justify-between overflow-hidden bg-gradient-to-br ${item.bg} px-6 text-white`}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-8 left-10 h-24 w-24 rounded-full bg-[#FEF08A]/20 blur-lg" />
      <div className="relative z-10 space-y-1">
        <span className="inline-block rounded bg-[#FEF08A] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F172A]">
          {item.label}
        </span>
        <p className="font-mono text-xs text-sky-100">Bug to Release Guide</p>
      </div>
      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-xs">
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  );
}

