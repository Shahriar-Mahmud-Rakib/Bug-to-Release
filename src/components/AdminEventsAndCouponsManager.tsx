"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Flame,
  Loader2,
  Plus,
  Save,
  Tag,
  ToggleLeft,
  ToggleRight,
  Trash2,
  X,
} from "lucide-react";
import type { CouponItem, DiscountType } from "@/lib/coupons";
import type { SaleEventConfig } from "@/lib/sale-events";

interface AdminEventsAndCouponsManagerProps {
  saleEvent: SaleEventConfig | null;
  coupons: CouponItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

function toLocalDatetimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminEventsAndCouponsManager({
  saleEvent,
  coupons,
  onRefresh,
  onToast,
}: AdminEventsAndCouponsManagerProps) {
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);

  // Coupon modal state
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("flat");
  const [discountValue, setDiscountValue] = useState("50");
  const [maxUses, setMaxUses] = useState("100");
  const [expiresAt, setExpiresAt] = useState("");
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");

  // Event modal state
  const [evActive, setEvActive] = useState(saleEvent?.is_active ?? true);
  const [evTitle, setEvTitle] = useState(
    saleEvent?.title || "7-Day Launch Super Sale"
  );
  const [evMessage, setEvMessage] = useState(saleEvent?.banner_message || "");
  const [evEndsAt, setEvEndsAt] = useState(() =>
    saleEvent?.ends_at
      ? toLocalDatetimeInput(saleEvent.ends_at)
      : toLocalDatetimeInput(
          new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        )
  );
  const [evPrice, setEvPrice] = useState(
    saleEvent?.event_price_bdt ? String(saleEvent.event_price_bdt) : ""
  );
  const [savingEvent, setSavingEvent] = useState(false);
  const [eventError, setEventError] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);

  function openEventModal() {
    setEvActive(saleEvent?.is_active ?? true);
    setEvTitle(saleEvent?.title || "7-Day Launch Super Sale");
    setEvMessage(saleEvent?.banner_message || "");
    setEvEndsAt(
      saleEvent?.ends_at
        ? toLocalDatetimeInput(saleEvent.ends_at)
        : toLocalDatetimeInput(
            new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          )
    );
    setEvPrice(
      saleEvent?.event_price_bdt ? String(saleEvent.event_price_bdt) : ""
    );
    setEventError("");
    setEventModalOpen(true);
  }

  async function handleCreateCoupon(e: FormEvent) {
    e.preventDefault();
    setCouponError("");
    setCreatingCoupon(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discount_type: discountType,
          discount_value: Number(discountValue),
          max_uses: maxUses.trim() ? Number(maxUses) : null,
          expires_at: expiresAt.trim() ? expiresAt : null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setCouponError(data.error || "Could not create promo code.");
        return;
      }
      setCode("");
      setExpiresAt("");
      setCouponModalOpen(false);
      onToast("Promo code created!");
      await onRefresh();
    } catch {
      setCouponError("Network error.");
    } finally {
      setCreatingCoupon(false);
    }
  }

  async function handleToggleCoupon(coupon: CouponItem) {
    setBusyId(coupon.id);
    try {
      const res = await fetch("/api/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: coupon.id, is_active: !coupon.is_active }),
      });
      if (res.ok) {
        onToast(
          `${coupon.code} ${!coupon.is_active ? "activated" : "paused"}.`
        );
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteCoupon(coupon: CouponItem) {
    if (!window.confirm(`Delete promo code "${coupon.code}"?`)) return;
    setBusyId(coupon.id);
    try {
      const res = await fetch(
        `/api/coupons?id=${encodeURIComponent(coupon.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        onToast(`Deleted promo code ${coupon.code}.`);
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveEvent(e: FormEvent) {
    e.preventDefault();
    setEventError("");
    setSavingEvent(true);
    try {
      const res = await fetch("/api/sale-events", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: evActive,
          title: evTitle,
          banner_message: evMessage,
          ends_at: evEndsAt,
          event_price_bdt: evPrice.trim() ? Number(evPrice) : null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setEventError(data.error || "Could not save sale event.");
        return;
      }
      setEventModalOpen(false);
      onToast("Flash Sale event saved!");
      await onRefresh();
    } catch {
      setEventError("Network error.");
    } finally {
      setSavingEvent(false);
    }
  }

  async function handleToggleEvent() {
    if (!saleEvent) return;
    setBusyId("sale-event");
    try {
      const res = await fetch("/api/sale-events", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: !saleEvent.is_active,
          title: saleEvent.title,
          banner_message: saleEvent.banner_message,
          ends_at: saleEvent.ends_at,
          event_price_bdt: saleEvent.event_price_bdt,
        }),
      });
      if (res.ok) {
        onToast(
          `Flash Sale ${!saleEvent.is_active ? "activated" : "paused"}.`
        );
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteEvent() {
    if (!saleEvent) return;
    if (!window.confirm(`Disable and reset "${saleEvent.title}"?`)) return;
    setBusyId("sale-event");
    try {
      const res = await fetch("/api/sale-events", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: false,
          title: "Launch Super Sale",
          banner_message: "",
          ends_at: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
          ).toISOString(),
          event_price_bdt: null,
        }),
      });
      if (res.ok) {
        onToast("Flash Sale event reset & disabled.");
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Events &amp; Promo Codes
          </h1>
          <p className="text-xs text-[#64748B]">
            Toggle, edit, or delete your Flash Sale banner and checkout promo
            codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCouponError("");
              setCouponModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
          >
            <Plus className="h-4 w-4" />
            Add Coupon
          </button>
          <button
            type="button"
            onClick={openEventModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1E293B]"
          >
            <Flame className="h-4 w-4 text-[#F59E0B]" />
            Add Event
          </button>
        </div>
      </div>

      {/* Flash Sale Event List Card */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Flash Sale / Super Sale Events
          </h2>
        </div>
        {!saleEvent ? (
          <div className="p-6 text-center text-sm text-[#64748B]">
            No sale event configured. Click &ldquo;+ Add Event&rdquo; above.
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-2.5 py-1 font-mono text-xs font-extrabold text-[#B45309]">
                  <Flame className="h-3.5 w-3.5" />
                  {saleEvent.title}
                </span>
                {saleEvent.event_price_bdt && (
                  <span className="font-mono text-xs font-bold text-[#0F172A]">
                    Override: ৳{saleEvent.event_price_bdt}
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    saleEvent.is_active
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {saleEvent.is_active ? "ACTIVE" : "PAUSED"}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                Ends: {new Date(saleEvent.ends_at).toLocaleString()}
                {saleEvent.banner_message
                  ? ` • ${saleEvent.banner_message}`
                  : ""}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busyId === "sale-event"}
                onClick={handleToggleEvent}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                {saleEvent.is_active ? (
                  <>
                    <ToggleRight className="h-4 w-4 text-[#10B981]" />
                    Pause
                  </>
                ) : (
                  <>
                    <ToggleLeft className="h-4 w-4 text-[#64748B]" />
                    Activate
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={busyId === "sale-event"}
                onClick={handleDeleteEvent}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Coupons List Card */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Promo Codes ({coupons.length})
          </h2>
        </div>
        {coupons.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            No promo codes created yet. Click &ldquo;+ Add Coupon&rdquo; above.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-1 font-mono text-xs font-extrabold text-[#0369A1]">
                      {c.code}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#0F172A]">
                      {c.discount_type === "flat"
                        ? `৳${c.discount_value} OFF`
                        : `${c.discount_value}% OFF`}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        c.is_active
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {c.is_active ? "ACTIVE" : "PAUSED"}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#64748B]">
                    Used: {c.used_count}
                    {c.max_uses !== null
                      ? ` / ${c.max_uses}`
                      : " (Unlimited)"}
                    {c.expires_at
                      ? ` • Expires: ${new Date(c.expires_at).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => handleToggleCoupon(c)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                  >
                    {c.is_active ? (
                      <>
                        <ToggleRight className="h-4 w-4 text-[#10B981]" />
                        Pause
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="h-4 w-4 text-[#64748B]" />
                        Activate
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => handleDeleteCoupon(c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Coupon Modal */}
      {couponModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setCouponModalOpen(false)}
        >
          <form
            onSubmit={handleCreateCoupon}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCouponModalOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <Tag className="h-4 w-4 text-[#0284C7]" />
                <h3 className="text-base font-bold text-[#0F172A]">
                  Add New Promo Code
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="rounded-lg p-1 text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Promo Code *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="LAUNCH50"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm uppercase text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Discount Type
                </label>
                <select
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as DiscountType)
                  }
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="flat">Flat (BDT)</option>
                  <option value="percent">Percent (%)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Value ({discountType === "flat" ? "৳" : "%"}) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={discountType === "percent" ? 100 : 10000}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Max Uses (Optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  placeholder="Unlimited"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Expires At (Optional)
              </label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            {couponError && (
              <p className="text-xs font-medium text-rose-600">{couponError}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCouponModalOpen(false)}
                className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingCoupon}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-60"
              >
                {creatingCoupon ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Save Promo Code
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Flash Sale Event Modal */}
      {eventModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setEventModalOpen(false)}
        >
          <form
            onSubmit={handleSaveEvent}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#FACC15] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEventModalOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <Flame className="h-4 w-4 text-[#F59E0B]" />
                <h3 className="text-base font-bold text-[#0F172A]">
                  Configure Flash Sale Event
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="rounded-lg p-1 text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  End Date &amp; Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={evEndsAt}
                  onChange={(e) => setEvEndsAt(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Banner Message
              </label>
              <input
                type="text"
                value={evMessage}
                onChange={(e) => setEvMessage(e.target.value)}
                placeholder="Limited-time launch pricing on Book 01 + bonus templates!"
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 items-center">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Event Price Override (BDT)
                </label>
                <input
                  type="number"
                  min={1}
                  value={evPrice}
                  onChange={(e) => setEvPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={evActive}
                  onChange={(e) => setEvActive(e.target.checked)}
                  className="h-4 w-4 accent-[#0284C7]"
                />
                Activate Banner Immediately
              </label>
            </div>

            {eventError && (
              <p className="text-xs font-medium text-rose-600">{eventError}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEvent}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E293B] disabled:opacity-60"
              >
                {savingEvent ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

