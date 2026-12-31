import Image from "next/image";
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
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="grid grid-cols-3 items-center gap-1.5 sm:gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 sm:p-3.5">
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
          <div className="overflow-x-auto rounded-2xl bg-[#0F172A] p-3.5 sm:p-4 font-mono text-[11px] leading-relaxed text-slate-200 shadow-inner">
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
                The First Bug: Manual SQA Playbook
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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/40 bg-[#0284C7]/20 px-3.5 py-1.5 text-xs font-semibold text-[#BAE6FD] shadow-sm backdrop-blur-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
          Zero-Flake Playbooks
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-3.5 py-1.5 text-xs font-semibold text-[#6EE7B7] shadow-sm backdrop-blur-sm">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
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
  coverImage,
}: {
  title: string;
  seriesLabel: string;
  isAvailable: boolean;
  editionIndex: number;
  coverImage?: string;
}) {
  const gradients = [
    "from-[#0F172A] via-[#0369A1] to-[#06B6D4]",
    "from-[#0F172A] via-[#1E293B] to-[#0284C7]",
    "from-[#0F172A] via-[#0F766E] to-[#06B6D4]",
  ];
  const gradient = gradients[editionIndex % gradients.length];

  if (coverImage) {
    return (
      <div className="relative flex items-center justify-center overflow-hidden border-b border-[#1E293B] bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] px-4 py-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#06B6D4]/20 blur-2xl" />
        <div className="pointer-events-none absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-[#10B981]/15 blur-2xl" />
        <Image
          src={coverImage}
          alt={title}
          width={420}
          height={520}
          unoptimized={!coverImage.startsWith("/")}
          className="relative z-10 h-56 w-auto rounded-xl object-contain drop-shadow-[0_20px_30px_rgba(6,182,212,0.22)] transition-transform duration-300 group-hover:scale-[1.04] sm:h-64"
        />
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] px-6 py-8">
      {/* Electric Cyan & Amber ambient glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#06B6D4]/25 blur-2xl" />
      <div className="pointer-events-none absolute -left-8 -bottom-8 h-28 w-28 rounded-full bg-[#F59E0B]/20 blur-2xl" />

      {/* Realistic 3D Book Mockup */}
      <div className="relative flex [transform:perspective(900px)_rotateY(-11deg)] transition-all duration-300 group-hover:[transform:perspective(900px)_rotateY(-3deg)_translateY(-4px)]">
        {/* Spine Shadow & Rib */}
        <div className="w-4 rounded-l-md bg-gradient-to-r from-slate-950 via-slate-800 to-slate-900 shadow-inner border-r border-white/15" />

        {/* Book Front Cover */}
        <div
          className={`relative flex h-48 w-38 flex-col justify-between overflow-hidden bg-gradient-to-br ${gradient} p-4 text-white shadow-[12px_18px_32px_-8px_rgba(0,0,0,0.65)] ring-1 ring-white/15`}
        >
          {/* Glossy cover sheen */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-[#F59E0B] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-[#0F172A] shadow-xs">
              ED. 0{editionIndex + 1}
            </span>
            {isAvailable ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/20 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#34D399] ring-1 ring-[#10B981]/40">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                LIVE
              </span>
            ) : (
              <Lock className="h-3.5 w-3.5 text-cyan-200/80" />
            )}
          </div>

          <div className="relative z-10 space-y-1.5">
            <p className="font-mono text-[8px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              {seriesLabel}
            </p>
            <p className="line-clamp-4 text-xs font-extrabold leading-snug text-white drop-shadow-xs">
              {title}
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/20 pt-2">
            <span className="font-mono text-[9px] font-bold text-[#FDE047]">
              &lt; Bug to Release /&gt;
            </span>
          </div>
        </div>

        {/* Realistic Stacked Page Thickness Edge */}
        <div
          className="my-1 w-2.5 rounded-r-sm border-y border-r border-slate-300 shadow-md"
          style={{
            background:
              "repeating-linear-gradient(90deg, #f8fafc 0px, #f8fafc 1px, #cbd5e1 1px, #cbd5e1 2px)",
          }}
        />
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
    <div className="relative mx-auto max-w-md overflow-hidden px-3 pt-3 pb-7 sm:overflow-visible sm:px-0">
      <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#06B6D4]/25 via-[#F59E0B]/20 to-[#10B981]/25 blur-2xl" />

      {/* Fanned Back Page 2 (Right Tilt) */}
      <div className="pointer-events-none absolute right-2 top-3 h-[84%] w-[88%] rotate-4 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 shadow-md opacity-90">
        <div className="flex items-center justify-between border-b border-[#BAE6FD] pb-2">
          <span className="font-mono text-[9px] font-bold text-[#0369A1]">
            PAGE 03 • RELEASE SIGN-OFF
          </span>
          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-2.5 w-3/4 rounded bg-[#BAE6FD]/70" />
          <div className="h-2.5 w-5/6 rounded bg-[#BAE6FD]/50" />
          <div className="h-2.5 w-2/3 rounded bg-[#BAE6FD]/60" />
        </div>
      </div>

      {/* Fanned Back Page 1 (Left Tilt) */}
      <div className="pointer-events-none absolute left-2 top-2 h-[84%] w-[88%] -rotate-3 rounded-2xl border border-[#FDE047] bg-[#FEFCE8] p-4 shadow-md opacity-95">
        <div className="flex items-center justify-between border-b border-[#FDE047] pb-2">
          <span className="font-mono text-[9px] font-bold text-[#713F12]">
            PAGE 02 • API &amp; PAYLOADS
          </span>
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-2.5 w-4/5 rounded bg-[#FDE047]/60" />
          <div className="h-2.5 w-2/3 rounded bg-[#FDE047]/40" />
        </div>
      </div>

      {/* Front Main Checklist Page */}
      <div className="relative rounded-2xl border-2 border-[#0F172A]/10 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-[#22D3EE] shadow-xs">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold text-[#0284C7]">
                {fileName}
              </p>
              <p className="text-xs font-extrabold text-[#0F172A] line-clamp-1">
                {title}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#10B981] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-white shadow-xs">
            FREE PDF
          </span>
        </div>

        <div className="mt-3.5 space-y-2 text-xs">
          {[
            "DevTools Network: 4xx/5xx & Slow XHR Checks",
            "Postman: Schema, Auth & Boundary Assertions",
            "Mobile: Offline, Interrupts & Permission States",
            "Production: Console Zero-Error & Store Sign-Off",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[#0F172A]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
              <span className="truncate font-semibold">{item}</span>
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

