"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Tag, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import type { CouponItem, DiscountType } from "@/lib/coupons";

interface AdminCouponsManagerProps {
  coupons: CouponItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminCouponsManager({
  coupons,
  onRefresh,
  onToast,
}: AdminCouponsManagerProps) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("flat");
  const [discountValue, setDiscountValue] = useState("50");
  const [maxUses, setMaxUses] = useState("100");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setCreating(true);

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
        setError(data.error || "Could not create promo code.");
        return;
      }
      setCode("");
      onToast("Promo code created!");
      await onRefresh();
    } catch {
      setError("Network error.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggle(coupon: CouponItem) {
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

  async function handleDelete(coupon: CouponItem) {
    setBusyId(coupon.id);
    try {
      const res = await fetch(`/api/coupons?id=${encodeURIComponent(coupon.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onToast(`Deleted promo code ${coupon.code}.`);
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Create Coupon Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-[#0284C7]" />
          <h3 className="text-base font-bold text-[#0F172A]">
            Create New Promo Code
          </h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Promo Code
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
              onChange={(e) => setDiscountType(e.target.value as DiscountType)}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            >
              <option value="flat">Flat (BDT)</option>
              <option value="percent">Percent (%)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Value ({discountType === "flat" ? "৳" : "%"})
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
        </div>

        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1] disabled:opacity-60"
        >
          {creating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Add Promo Code
        </button>
      </form>

      {/* Coupons List */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
          <h3 className="text-sm font-bold text-[#0F172A]">
            Active &amp; Saved Promo Codes ({coupons.length})
          </h3>
        </div>
        {coupons.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            No promo codes created yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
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
                    {c.max_uses !== null ? ` / ${c.max_uses}` : " (Unlimited)"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => handleToggle(c)}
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
                    onClick={() => handleDelete(c)}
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
    </div>
  );
}

