"use client";

import { useState, type FormEvent } from "react";
import { Flame, Loader2, Save } from "lucide-react";
import type { SaleEventConfig } from "@/lib/sale-events";

interface AdminSaleEventManagerProps {
  saleEvent: SaleEventConfig;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

function toLocalDatetimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminSaleEventManager({
  saleEvent,
  onRefresh,
  onToast,
}: AdminSaleEventManagerProps) {
  const [isActive, setIsActive] = useState(saleEvent.is_active);
  const [title, setTitle] = useState(saleEvent.title);
  const [bannerMessage, setBannerMessage] = useState(saleEvent.banner_message);
  const [endsAt, setEndsAt] = useState(() =>
    toLocalDatetimeInput(saleEvent.ends_at)
  );
  const [eventPriceBdt, setEventPriceBdt] = useState(
    saleEvent.event_price_bdt ? String(saleEvent.event_price_bdt) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/sale-events", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: isActive,
          title,
          banner_message: bannerMessage,
          ends_at: endsAt,
          event_price_bdt: eventPriceBdt.trim() ? Number(eventPriceBdt) : null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not save sale event.");
        return;
      }
      onToast("Flash Sale event settings updated!");
      await onRefresh();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F59E0B] text-[#0F172A]">
            <Flame className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Flash Sale / Super Sale Countdown Banner
            </h3>
            <p className="text-xs text-[#713F12]">
              Displays a live countdown timer on Home and E-Books pages until
              the end time.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#FDE047] bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A]">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 accent-[#0284C7]"
          />
          {isActive ? "Event Active (Visible)" : "Event Paused (Hidden)"}
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            Event Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="7-Day Launch Super Sale"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            End Date &amp; Time
          </label>
          <input
            type="datetime-local"
            required
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            Banner Message
          </label>
          <input
            type="text"
            value={bannerMessage}
            onChange={(e) => setBannerMessage(e.target.value)}
            placeholder="Limited-time launch pricing on Book 01 + bonus QA templates!"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
            Event Price Override (BDT, Optional)
          </label>
          <input
            type="number"
            min={1}
            value={eventPriceBdt}
            onChange={(e) => setEventPriceBdt(e.target.value)}
            placeholder="e.g., 149"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1E293B] disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Save Flash Sale Settings
      </button>
    </form>
  );
}

