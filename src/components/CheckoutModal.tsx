"use client";

import { useState, type FormEvent } from "react";
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  Loader2,
  Smartphone,
  Bell,
} from "lucide-react";
import { EBOOKS, type EbookItem } from "@/lib/config";
import type { PaymentMethod } from "@/lib/storage";

interface CheckoutModalProps {
  book: EbookItem | null;
  books?: EbookItem[];
  mode: "checkout" | "waitlist";
  bkashNumber: string;
  rocketNumber: string;
  onClose: () => void;
}

export function CheckoutModal({
  book,
  books = EBOOKS,
  mode,
  bkashNumber,
  rocketNumber,
  onClose,
}: CheckoutModalProps) {
  const purchasableBooks = books.filter((b) => b.status === "available");

  const [selectedBookId, setSelectedBookId] = useState<string>(
    book?.id || purchasableBooks[0]?.id || "book-1"
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bKash");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [website, setWebsite] = useState("");
  const [copiedNum, setCopiedNum] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!book) return null;

  const activeBook = books.find((b) => b.id === selectedBookId) ?? book;
  const activeNumber = paymentMethod === "bKash" ? bkashNumber : rocketNumber;

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(activeNumber);
      setCopiedNum(true);
      setTimeout(() => setCopiedNum(false), 1800);
    } catch {
      // ignore
    }
  }

  async function handleCheckoutSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          whatsapp,
          bookId: activeBook.id,
          paymentMethod,
          transactionId,
          website,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not submit order.");
        setSubmitting(false);
        return;
      }
      setSuccessMsg(
        data.message ||
          "Order received! Once verified, your download link will be sent to your email & WhatsApp."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWaitlistSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          resourceName: `Waitlist: ${book?.title}`,
          website,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not join waitlist.");
        setSubmitting(false);
        return;
      }
      setSuccessMsg(
        `You're on the early-bird waitlist for "${book?.title}"! We'll notify you on launch with a 30% subscriber discount.`
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[#64748B] transition hover:text-[#0F172A]"
        >
          <X className="h-4 w-4" />
        </button>

        {successMsg ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] border border-[#86EFAC]">
              <CheckCircle2 className="h-8 w-8 text-[#15803D]" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A]">
              {mode === "checkout" ? "Order Submitted!" : "Waitlist Confirmed!"}
            </h3>
            <p className="text-sm leading-relaxed text-[#334155]">
              {successMsg}
            </p>
            {mode === "checkout" && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left text-xs text-[#334155] space-y-1">
                <p>
                  <strong className="text-[#0F172A]">Book:</strong>{" "}
                  {activeBook.title}
                </p>
                <p>
                  <strong className="text-[#0F172A]">Method:</strong>{" "}
                  {paymentMethod} (৳{activeBook.priceBdt})
                </p>
                <p>
                  <strong className="text-[#0F172A]">TrxID:</strong>{" "}
                  <span className="font-mono font-semibold text-[#15803D]">
                    {transactionId.toUpperCase()}
                  </span>
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#0284C7] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0369A1]"
            >
              Done
            </button>
          </div>
        ) : mode === "waitlist" ? (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-medium text-[#0369A1]">
              <Bell className="h-3.5 w-3.5" />
              Upcoming Release Waitlist
            </span>
            <h3 className="mt-3 text-xl font-bold text-[#0F172A]">
              Notify Me: {book.title}
            </h3>
            <p className="mt-1 text-sm text-[#334155]">
              Get notified as soon as this playbook ships — plus an exclusive
              early-bird launch discount.
            </p>

            <form onSubmit={handleWaitlistSubmit} className="mt-5 space-y-4">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Tanvir Ahmed"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0369A1] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Join Waitlist"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold text-[#15803D]">
              <Smartphone className="h-3.5 w-3.5" />
              bKash / Rocket Manual Checkout
            </span>
            <h3 className="mt-3 text-xl font-bold text-[#0F172A]">
              Complete Your E-Book Order
            </h3>

            {/* Payment Instructions Box (Soft Yellow highlight) */}
            <div className="mt-4 rounded-xl border border-[#FACC15] bg-[#FEFCE8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#713F12]">
                  Step 1: Send Money (Personal)
                </span>
                <div className="flex rounded-lg border border-[#CBD5E1] bg-white p-0.5">
                  {(["bKash", "Rocket"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                        paymentMethod === method
                          ? method === "bKash"
                            ? "bg-pink-600 text-white"
                            : "bg-purple-600 text-white"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                    {paymentMethod} Personal Number
                  </p>
                  <p className="font-mono text-base font-bold text-[#0F172A]">
                    {activeNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyNumber}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  {copiedNum ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-[#713F12]">
                Send{" "}
                <strong className="text-[#0F172A]">
                  ৳{activeBook.priceBdt} BDT
                </strong>{" "}
                via {paymentMethod} &quot;Send Money&quot;, then enter your
                Transaction ID (TrxID) below.
              </p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="mt-4 space-y-3.5">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Book Selected
                </label>
                <select
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                >
                  {purchasableBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} — ৳{b.priceBdt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+88017..."
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Email Address (for PDF delivery)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  {paymentMethod} Transaction ID (TrxID)
                </label>
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g., BKH9X4M2P1"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm uppercase text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  `Submit ${paymentMethod} Order (৳${activeBook.priceBdt})`
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
