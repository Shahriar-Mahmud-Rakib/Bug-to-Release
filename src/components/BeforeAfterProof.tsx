import { CheckCircle2, XCircle, Sparkles } from "lucide-react";

export function BeforeAfterProof() {
  return (
    <section className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold text-[#0369A1]">
            <Sparkles className="h-3.5 w-3.5" />
            The Bug to Release Difference
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-[34px]">
            Stop Getting &ldquo;Cannot Reproduce&rdquo; Replies
          </h2>
          <p className="mt-2 text-sm text-[#334155] sm:text-base">
            See how the exact DevTools &amp; API forensics inside Book 1
            transform vague bug tickets into 15-minute fixes.
          </p>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-2">
          {/* BEFORE */}
          <div className="min-w-0 rounded-3xl border border-rose-200 bg-white p-5 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 pb-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-rose-600">
                <XCircle className="h-4 w-4" />
                Before • Vague Ticket
              </span>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-700">
                Closed: Cannot Reproduce
              </span>
            </div>

            <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 font-mono text-xs text-slate-600">
              <p className="font-bold text-slate-800">
                Title: Checkout button not working!!
              </p>
              <p>
                &ldquo;I clicked Submit on the payment page and nothing
                happened. Please fix ASAP.&rdquo;
              </p>
              <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-500 space-y-1">
                <p>• No environment or browser version</p>
                <p>• No HTTP status code or failed API payload</p>
                <p>• Developer wastes 2 hours guessing</p>
              </div>
            </div>
          </div>

          {/* AFTER */}
          <div className="min-w-0 rounded-3xl border border-[#FACC15] bg-[#FEFCE8] p-5 sm:p-8 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FDE047] pb-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#15803D]">
                <CheckCircle2 className="h-4 w-4" />
                After • Bug to Release Standard
              </span>
              <span className="rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                Fixed in 15 mins
              </span>
            </div>

            <div className="mt-5 space-y-3 rounded-2xl border border-[#BAE6FD] bg-white p-5 font-mono text-xs text-[#334155]">
              <p className="font-bold text-[#0F172A]">
                [Checkout] POST /api/orders returns 400 when TrxID has leading
                space
              </p>
              <div className="overflow-x-auto rounded-lg bg-[#0F172A] p-3 text-[11px] text-slate-200">
                <p className="text-sky-300">
                  POST /api/orders → 400 Bad Request (42ms)
                </p>
                <p className="text-amber-300">
                  Payload: &#123; &quot;transactionId&quot;: &quot; BKH9X4M2&quot; &#125;
                </p>
                <p className="text-emerald-400">
                  Fix: Trim input before regex check + show inline error
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                <span className="rounded bg-[#E0F2FE] px-2 py-0.5 font-semibold text-[#0369A1]">
                  Chrome 131 • Desktop
                </span>
                <span className="rounded bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#15803D]">
                  HAR + Console Attached
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

