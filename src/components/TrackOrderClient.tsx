"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Mail,
  PackageSearch,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { isValidEmail } from "@/lib/validation";

interface TrackedOrderResult {
  order: {
    id: string;
    orderCode: string | null;
    transactionId: string;
    email: string;
    name: string;
    bookTitle: string;
    amountBdt: number;
    paymentMethod: string;
    status: "pending" | "verified" | "rejected";
    downloadCount: number;
    maxDownloads: number;
    createdAt: string;
  };
  downloadUrl: string | null;
}

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const initialRef = searchParams.get("ref") || "";

  const [email, setEmail] = useState(initialEmail);
  const [ref, setRef] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackedOrderResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const runLookup = useCallback(async (lookupEmail: string, lookupRef: string) => {
    setError("");
    setResult(null);

    if (!isValidEmail(lookupEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    const cleanRef = lookupRef.trim().replace(/^#/, "");
    if (!cleanRef) {
      setError("Please enter your 6-digit Order ID or Transaction ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: lookupEmail.trim().toLowerCase(),
          ref: cleanRef,
        }),
      });
      const data = (await res.json()) as TrackedOrderResult & {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "No matching order found.");
        return;
      }
      setResult(data);
      window.requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialEmail && initialRef) {
      queueMicrotask(() => {
        void runLookup(initialEmail, initialRef);
      });
    }
  }, [initialEmail, initialRef, runLookup]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await runLookup(email, ref);
  }

  async function handleSecureDownload() {
    if (!result) return;
    setDownloadError("");
    setDownloading(true);
    try {
      const res = await fetch("/api/books/download-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: result.order.id,
          email: result.order.email,
        }),
      });
      const data = (await res.json()) as {
        downloadUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.downloadUrl) {
        setDownloadError(
          data.error || "Could not start secure download. Please try again."
        );
        return;
      }

      setResult((prev) =>
        prev
          ? {
              ...prev,
              order: {
                ...prev.order,
                downloadCount: (prev.order.downloadCount ?? 0) + 1,
              },
            }
          : prev
      );
      window.location.assign(data.downloadUrl);
    } catch {
      setDownloadError("Network error while preparing your secure PDF.");
    } finally {
      setDownloading(false);
    }
  }

  const supportEmail = SITE_CONFIG.author.email;
  const gmailSupportUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    supportEmail
  )}&su=${encodeURIComponent("Order Verification Help - Bug to Release")}`;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Store
        </Link>
      </div>

      {/* Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3.5 py-1 font-mono text-xs font-semibold text-[#0369A1]">
          <PackageSearch className="h-3.5 w-3.5" />
          Order Verification &amp; PDF Download
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
          Track Your E-Book Order
        </h1>
        <p className="text-sm leading-relaxed text-[#334155] sm:text-base">
          Enter your checkout email along with your{" "}
          <strong className="text-[#0F172A]">6-digit Order ID</strong> (e.g.,{" "}
          <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-xs font-bold text-[#0284C7]">
            256075
          </code>
          ) or{" "}
          <strong className="text-[#0F172A]">bKash / Rocket TrxID</strong> to
          check verification status and download your PDF.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-lg sm:p-8 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F172A]">
              Customer Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-3 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F172A]">
              Order ID or TrxID
            </label>
            <input
              type="text"
              required
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="256075 or BKH9X4M2P1"
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-3 font-mono text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#1E293B] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:from-[#0284C7] hover:to-[#0EA5E9] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-[#22D3EE]" />
          )}
          Check Order Status
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
          Your download link unlocks exclusively for the book you purchased.
        </p>
      </form>

      {/* Order Status Result Card */}
      {result && (
        <div ref={resultRef} className="scroll-mt-24 space-y-4">
          {result.order.status === "pending" && (
            <div className="rounded-3xl border-2 border-[#FACC15] bg-[#FEFCE8] p-6 shadow-md sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEF08A] text-[#713F12]">
                  <Clock className="h-6 w-6" />
                </span>
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B45309]">
                    Status: Pending Verification
                  </span>
                  <h2 className="text-lg font-extrabold text-[#0F172A]">
                    ⏳ Payment Under Verification
                  </h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#713F12]">
                ⏳ Payment Under Verification (usually 15–60 mins). Check back
                here once verified to unlock your PDF.
              </p>
              <div className="rounded-2xl border border-[#FDE047] bg-white p-4 text-xs text-[#334155] space-y-1">
                {result.order.orderCode && (
                  <p>
                    <strong className="text-[#0F172A]">Order ID:</strong> #
                    <span className="font-mono font-bold">
                      {result.order.orderCode}
                    </span>
                  </p>
                )}
                <p>
                  <strong className="text-[#0F172A]">Book:</strong>{" "}
                  {result.order.bookTitle}
                </p>
                <p>
                  <strong className="text-[#0F172A]">TrxID:</strong>{" "}
                  <span className="font-mono font-bold">
                    {result.order.transactionId}
                  </span>{" "}
                  ({result.order.paymentMethod} • ৳{result.order.amountBdt})
                </p>
              </div>
            </div>
          )}

          {result.order.status === "rejected" && (
            <div className="rounded-3xl border-2 border-rose-300 bg-rose-50 p-6 shadow-md sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                  <XCircle className="h-6 w-6" />
                </span>
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-700">
                    Status: Rejected
                  </span>
                  <h2 className="text-lg font-extrabold text-[#0F172A]">
                    ❌ Payment Verification Failed
                  </h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-rose-900">
                ❌ Payment Verification Failed — Please contact our brand
                support email with your Order ID and TrxID.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-white p-4 text-xs">
                <div className="space-y-1 text-[#334155]">
                  {result.order.orderCode && (
                    <p>
                      <strong className="text-[#0F172A]">Order ID:</strong> #
                      <span className="font-mono font-bold">
                        {result.order.orderCode}
                      </span>
                    </p>
                  )}
                  <p>
                    <strong className="text-[#0F172A]">TrxID:</strong>{" "}
                    <span className="font-mono font-bold">
                      {result.order.transactionId}
                    </span>
                  </p>
                </div>
                <a
                  href={gmailSupportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0284C7]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#22D3EE]" />
                  Email {supportEmail}
                </a>
              </div>
            </div>
          )}

          {result.order.status === "verified" && result.downloadUrl && (
            <div className="rounded-3xl border-2 border-[#10B981] bg-[#ECFDF5] p-6 shadow-lg sm:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#10B981] text-white shadow-sm">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#047857]">
                    Ready to Download
                  </span>
                  <h2 className="text-xl font-extrabold text-[#0F172A]">
                    ✅ Payment Verified
                  </h2>
                </div>
              </div>

              <div className="rounded-2xl border border-[#A7F3D0] bg-white p-4 text-xs text-[#334155] space-y-1">
                {result.order.orderCode && (
                  <p>
                    <strong className="text-[#0F172A]">Order ID:</strong> #
                    <span className="font-mono font-bold text-[#0284C7]">
                      {result.order.orderCode}
                    </span>
                  </p>
                )}
                <p>
                  <strong className="text-[#0F172A]">Purchased Book:</strong>{" "}
                  {result.order.bookTitle}
                </p>
                <p>
                  <strong className="text-[#0F172A]">TrxID:</strong>{" "}
                  <span className="font-mono font-bold">
                    {result.order.transactionId}
                  </span>
                </p>
                <p>
                  <strong className="text-[#0F172A]">Download Quota:</strong>{" "}
                  <span className="font-mono font-bold text-[#047857]">
                    {Math.max(
                      0,
                      (result.order.maxDownloads ?? 5) -
                        (result.order.downloadCount ?? 0)
                    )}{" "}
                    of {result.order.maxDownloads ?? 5} downloads left
                  </span>
                </p>
              </div>

              {(result.order.maxDownloads ?? 5) -
                (result.order.downloadCount ?? 0) <=
              0 ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 space-y-2">
                  <p className="font-bold">
                    Maximum download limit (5/5) reached for this order.
                  </p>
                  <p>
                    Please email{" "}
                    <a
                      href={gmailSupportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                    >
                      {supportEmail}
                    </a>{" "}
                    with your Order ID to reset your download quota.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {downloadError && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      {downloadError}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={handleSecureDownload}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-105 disabled:opacity-60"
                  >
                    {downloading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Preparing Watermarked PDF...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Download {result.order.bookTitle} (PDF)
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

