"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  Loader2,
  Smartphone,
  Bell,
  ShieldCheck,
  Sparkles,
  FileText,
  Tag,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { EBOOKS, type EbookItem } from "@/lib/config";
import type { PaymentMethod } from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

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

  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    finalAmount: number;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [createdOrderCode, setCreatedOrderCode] = useState<string>("");
  const [copiedOrderCode, setCopiedOrderCode] = useState(false);

  if (!book) return null;

  const activeBook = books.find((b) => b.id === selectedBookId) ?? book;
  const activeNumber = paymentMethod === "bKash" ? bkashNumber : rocketNumber;
  const finalPayableBdt = appliedPromo
    ? appliedPromo.finalAmount
    : activeBook.priceBdt;
  const promoDiscountBdt = appliedPromo ? appliedPromo.discountAmount : 0;
  const savingsBdt =
    activeBook.originalPriceBdt && activeBook.originalPriceBdt > activeBook.priceBdt
      ? activeBook.originalPriceBdt - activeBook.priceBdt
      : 0;
  const discountPct =
    activeBook.originalPriceBdt && activeBook.originalPriceBdt > activeBook.priceBdt
      ? Math.round((savingsBdt / activeBook.originalPriceBdt) * 100)
      : 0;

  async function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoError("");
    setPromoLoading(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, bookId: activeBook.id }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        discountAmount?: number;
        finalAmount?: number;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.code) {
        setPromoError(data.error || "Invalid promo code.");
        setAppliedPromo(null);
        return;
      }
      setAppliedPromo({
        code: data.code,
        discountAmount: data.discountAmount ?? 0,
        finalAmount: data.finalAmount ?? activeBook.priceBdt,
      });
    } catch {
      setPromoError("Could not validate promo code.");
    } finally {
      setPromoLoading(false);
    }
  }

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
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address for PDF delivery.");
      return;
    }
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
          couponCode: appliedPromo?.code || undefined,
          website,
        }),
      });
      const data = (await res.json()) as {
        order?: { order_code?: string };
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not submit order.");
        setSubmitting(false);
        return;
      }
      if (data.order?.order_code) {
        setCreatedOrderCode(data.order.order_code);
      }
      setSuccessMsg(
        data.message ||
          "Order received! Once verified, your PDF download link will be sent directly to your Email."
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
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`relative max-h-[92vh] w-full overflow-y-auto overflow-x-hidden rounded-3xl border border-[#CBD5E1] bg-white p-4 shadow-2xl sm:p-8 ${
          mode === "checkout" && !successMsg ? "max-w-4xl" : "max-w-lg"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#0F172A] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[#64748B] transition hover:border-[#0F172A] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {successMsg ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] border border-[#86EFAC]">
              <CheckCircle2 className="h-8 w-8 text-[#10B981]" />
            </div>
            <h3 className="text-xl font-extrabold text-[#0F172A]">
              {mode === "checkout" ? "Order Submitted!" : "Waitlist Confirmed!"}
            </h3>
            <p className="text-sm leading-relaxed text-[#334155]">
              {successMsg}
            </p>
            {mode === "checkout" && (
              <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-left text-xs text-[#334155] space-y-2">
                {createdOrderCode && (
                  <div className="flex items-center justify-between rounded-xl border border-[#38BDF8] bg-white px-3.5 py-2.5">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Your Order ID
                      </p>
                      <p className="font-mono text-base font-extrabold text-[#0284C7]">
                        #{createdOrderCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(createdOrderCode);
                          setCopiedOrderCode(true);
                          setTimeout(() => setCopiedOrderCode(false), 1800);
                        } catch {
                          // ignore
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-bold text-[#0F172A] hover:border-[#0284C7]"
                    >
                      {copiedOrderCode ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#10B981]" />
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
                )}
                <p>
                  <strong className="text-[#0F172A]">Purchased Book:</strong>{" "}
                  {activeBook.title}
                </p>
                <p>
                  <strong className="text-[#0F172A]">Email:</strong> {email}
                </p>
                <p>
                  <strong className="text-[#0F172A]">Transaction ID:</strong>{" "}
                  <span className="font-mono font-semibold text-[#15803D]">
                    {transactionId}
                  </span>{" "}
                  ({paymentMethod} • ৳{finalPayableBdt})
                </p>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {mode === "checkout" && (
                <Link
                  href={`/track-order?email=${encodeURIComponent(
                    email.trim().toLowerCase()
                  )}&ref=${encodeURIComponent(
                    createdOrderCode || transactionId.trim()
                  )}`}
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
                >
                  Track Order &amp; Download
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-bold text-[#0F172A] transition hover:bg-[#F8FAFC]"
              >
                Done
              </button>
            </div>
          </div>
        ) : mode === "waitlist" ? (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold text-[#0369A1]">
              <Bell className="h-3.5 w-3.5" />
              Upcoming Release Waitlist
            </span>
            <h3 className="mt-3 text-xl font-extrabold text-[#0F172A]">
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
                <label className="mb-1.5 block text-xs font-bold text-[#0F172A]">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Tanvir Ahmed"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#06B6D4] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0F172A]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#06B6D4] focus:outline-none"
                />
              </div>

              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] to-[#1E293B] px-4 py-3 text-sm font-bold text-white transition hover:from-[#0284C7] hover:to-[#06B6D4] disabled:opacity-60"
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
          <div className="grid gap-7 lg:grid-cols-12">
            {/* LEFT COLUMN: Form & Payment Method */}
            <div className="space-y-5 lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-bold text-[#15803D]">
                  <Smartphone className="h-3.5 w-3.5" />
                  Instant Digital Checkout
                </span>
                <h3 className="mt-2.5 text-2xl font-extrabold text-[#0F172A]">
                  Complete Your Order
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Send money via bKash or Rocket and enter your Transaction ID
                  for verification.
                </p>
              </div>

              {/* Visual Payment Method Cards */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  1. Choose Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(["bKash", "Rocket"] as const).map((method) => {
                    const selected = paymentMethod === method;
                    const isBkash = method === "bKash";
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                          selected
                            ? isBkash
                              ? "border-pink-600 bg-pink-50/70 shadow-sm"
                              : "border-purple-600 bg-purple-50/70 shadow-sm"
                            : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-sm font-extrabold ${
                              selected
                                ? isBkash
                                  ? "text-pink-700"
                                  : "text-purple-700"
                                : "text-[#0F172A]"
                            }`}
                          >
                            {method}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            Personal Send Money
                          </p>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            selected
                              ? isBkash
                                ? "border-pink-600 bg-pink-600"
                                : "border-purple-600 bg-purple-600"
                              : "border-[#CBD5E1]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Copyable Number Box */}
                <div className="flex items-center justify-between rounded-2xl border border-[#FACC15] bg-[#FEFCE8] px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#713F12]">
                      Send ৳{finalPayableBdt} BDT to {paymentMethod} Personal
                    </p>
                    <p className="font-mono text-base font-extrabold text-[#0F172A]">
                      {activeNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyNumber}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#FDE047] bg-white px-3 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
                  >
                    {copiedNum ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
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
              </div>

              {/* Buyer Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckoutSubmit}
                className="space-y-3.5"
              >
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

                {purchasableBooks.length > 1 && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                      Selected E-Book
                    </label>
                    <select
                      value={selectedBookId}
                      onChange={(e) => setSelectedBookId(e.target.value)}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#06B6D4] focus:outline-none"
                    >
                      {purchasableBooks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} — ৳{b.priceBdt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                    Full Name (in English — for Certificate &amp; Book License)
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Shahriar Mahmud"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#06B6D4] focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2 items-end">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                      Email Address (for PDF Delivery)
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                      Phone / WhatsApp Number ({paymentMethod})
                    </label>
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0F172A]">
                    {paymentMethod} Transaction ID (TrxID)
                  </label>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g., BKH9X4M2P1"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#06B6D4] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {error}
                  </p>
                )}
              </form>
            </div>

            {/* RIGHT COLUMN: Sticky Order Summary */}
            <div className="lg:col-span-5">
              <div className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-gradient-to-br from-[#0F172A] to-[#1E293B] p-5 sm:p-6 text-white shadow-xl lg:sticky lg:top-4">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                      Order Summary
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#34D399]">
                      <Sparkles className="h-3 w-3" />
                      Instant PDF
                    </span>
                  </div>

                  {/* Mini Cover + Book Title */}
                  <div className="mt-4 flex items-center gap-4">
                    {activeBook.coverImage ? (
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-[#0B1120] shadow-lg">
                        <Image
                          src={activeBook.coverImage}
                          alt={activeBook.title}
                          fill
                          unoptimized
                          className="object-contain p-0.5"
                        />
                      </div>
                    ) : (
                      <div className="flex h-20 w-16 shrink-0 flex-col justify-between rounded-r-lg border-l-4 border-[#F59E0B] bg-gradient-to-br from-[#0284C7] to-[#06B6D4] p-2 shadow-lg">
                        <span className="font-mono text-[8px] font-extrabold text-[#FEF08A]">
                          SQA
                        </span>
                        <span className="font-mono text-[7px] font-bold leading-tight text-white line-clamp-2">
                          Bug to Release
                        </span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase text-[#22D3EE]">
                        {activeBook.seriesLabel}
                      </p>
                      <h4 className="mt-0.5 text-sm font-extrabold leading-snug text-white">
                        {activeBook.title}
                      </h4>
                      <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-slate-300">
                        <FileText className="h-3 w-3 text-[#F59E0B]" />
                        {activeBook.pages}
                      </p>
                    </div>
                  </div>

                  {/* What You Unlock Ecosystem Value Box */}
                  <div className="mt-4 rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 p-3 space-y-1.5">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#34D399]">
                      What You Unlock (Included Free)
                    </p>
                    <ul className="space-y-1 text-[11px] text-slate-200">
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                        <span>
                          Licensed Watermarked PDF (via Order ID)
                        </span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                        <span>10 Daily AI QA Mentor Reviews</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#818CF8]" />
                        <span>
                          ShopKori Lab Solutions &amp; Future Updates
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Apply Promo Code */}
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <label className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                      <Tag className="h-3 w-3 text-[#22D3EE]" />
                      Promo Code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) =>
                          setPromoInput(e.target.value.toUpperCase())
                        }
                        placeholder="LAUNCH50"
                        disabled={!!appliedPromo}
                        className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-mono text-xs uppercase text-white placeholder-slate-400 focus:border-[#22D3EE] focus:outline-none disabled:opacity-60"
                      />
                      {appliedPromo ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput("");
                            setPromoError("");
                          }}
                          className="shrink-0 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/30"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          disabled={promoLoading || !promoInput.trim()}
                          className="shrink-0 rounded-xl bg-[#06B6D4] px-3.5 py-2 text-xs font-extrabold text-[#0F172A] transition hover:bg-[#22D3EE] disabled:opacity-50"
                        >
                          {promoLoading ? "..." : "Apply"}
                        </button>
                      )}
                    </div>
                    {promoError && (
                      <p className="mt-1.5 text-[11px] font-medium text-rose-300">
                        {promoError}
                      </p>
                    )}
                    {appliedPromo && (
                      <p className="mt-1.5 text-[11px] font-semibold text-[#34D399]">
                        Code {appliedPromo.code} applied (-৳{promoDiscountBdt})
                      </p>
                    )}
                  </div>

                  {/* Price & Discount Breakdown */}
                  <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                    {activeBook.originalPriceBdt && (
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Regular Price</span>
                        <span className="line-through">
                          ৳{activeBook.originalPriceBdt} BDT
                        </span>
                      </div>
                    )}
                    {savingsBdt > 0 && (
                      <div className="flex items-center justify-between text-[#34D399]">
                        <span>Launch Discount ({discountPct}% OFF)</span>
                        <span className="font-mono font-bold">
                          -৳{savingsBdt} BDT
                        </span>
                      </div>
                    )}
                    {appliedPromo && (
                      <div className="flex items-center justify-between text-[#22D3EE]">
                        <span>Promo ({appliedPromo.code})</span>
                        <span className="font-mono font-bold">
                          -৳{promoDiscountBdt} BDT
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-white/10 pt-3 text-base font-extrabold text-white">
                      <span>Total Due</span>
                      <span className="font-mono text-xl text-[#F59E0B]">
                        ৳{finalPayableBdt} BDT
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 py-3.5 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/25 transition hover:brightness-105 disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      `Confirm Order — ৳${finalPayableBdt}`
                    )}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                    Verified in 15–60 mins • Sent to Email
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
