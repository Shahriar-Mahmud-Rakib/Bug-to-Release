"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Crown,
  Download,
  FlaskConical,
  Flame,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  PlatformUserRow,
  PlatformUserSegment,
} from "@/app/api/admin/users-lab/route";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { SpotlightCard } from "@/components/MotionPrimitives";

type FilterTab = "all" | PlatformUserSegment;

function formatRelativeTime(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(ts).toLocaleDateString();
}

export function AdminUsersLabManager({
  onCountChange,
}: {
  onCountChange?: (total: number) => void;
}) {
  const [users, setUsers] = useState<PlatformUserRow[]>([]);
  const [kpis, setKpis] = useState({
    totalPlatformUsers: 0,
    freeLabUsers: 0,
    freeTrackUsers: 0,
    paidTrackUsers: 0,
    onlineNow: 0,
  });
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [activeOnly, setActiveOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [realtimeStatus, setRealtimeStatus] = useState<
    "connecting" | "live" | "polling"
  >("connecting");
  const [toast, setToast] = useState("");

  const fetchUsersLab = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users-lab", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        kpis: typeof kpis;
        users: PlatformUserRow[];
      };
      if (data.kpis) {
        setKpis(data.kpis);
        onCountChange?.(data.kpis.totalPlatformUsers);
      }
      if (Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    queueMicrotask(() => {
      void fetchUsersLab();
    });
  }, [fetchUsersLab]);

  // Supabase Realtime subscription + 10s background sync fallback
  useEffect(() => {
    const fallbackTimer = setInterval(() => void fetchUsersLab(), 10000);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      queueMicrotask(() => setRealtimeStatus("polling"));
      return () => clearInterval(fallbackTimer);
    }

    const channel = supabase
      .channel("admin-users-lab-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_learning_progress" },
        () => void fetchUsersLab()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lab_progress" },
        () => void fetchUsersLab()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "ebook_orders" },
        () => void fetchUsersLab()
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeStatus("polling");
        }
      });

    return () => {
      clearInterval(fallbackTimer);
      void supabase.removeChannel(channel);
    };
  }, [fetchUsersLab]);

  async function handleTogglePro(row: PlatformUserRow) {
    if (!row.userId) return;
    setTogglingId(row.userId);
    const nextVal = !row.isProUnlocked;
    try {
      const res = await fetch("/api/admin/users-lab", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: row.userId,
          isProUnlocked: nextVal,
        }),
      });
      if (res.ok) {
        setToast(
          `${row.name}: ${nextVal ? "Paid Days 6–30 Granted" : "Reverted to Free Days 1–5"}`
        );
        setTimeout(() => setToast(""), 3000);
        await fetchUsersLab();
      }
    } finally {
      setTogglingId(null);
    }
  }

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (filterTab !== "all" && u.segment !== filterTab) {
        return false;
      }
      if (activeOnly && !u.isOnline) {
        return false;
      }
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.sessionId || "").toLowerCase().includes(q)
      );
    });
  }, [users, filterTab, activeOnly, search]);

  function exportUsersCsv() {
    const headers = [
      "Name",
      "Email",
      "Session ID",
      "Segment",
      "Unlocked Day",
      "Completed Days",
      "XP",
      "Streak",
      "Lab %",
      "Lab Challenges",
      "Last Active",
    ];
    const rows = filteredUsers.map((u) => [
      u.name,
      u.email || "",
      u.sessionId || "",
      u.segment,
      String(u.unlockedDay),
      String(u.completedDaysCount),
      String(u.xp),
      String(u.streak),
      `${u.labPercent}%`,
      String(u.labChallengesDone),
      u.lastActiveAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) =>
        r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bug-to-release-users-lab-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#15803D]">
              <span
                className={`h-2 w-2 rounded-full ${
                  realtimeStatus === "live"
                    ? "animate-pulse bg-[#10B981]"
                    : "bg-[#F59E0B]"
                }`}
              />
              {realtimeStatus === "live"
                ? "Live Supabase Realtime Connected"
                : "Live Sync Active"}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Online Now: {kpis.onlineNow}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
            Users &amp; Practice Lab Analytics
          </h1>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Real-time view of Free Practice Lab practitioners, 30-Day Free Trial
            learners, and Paid Book 01 unlocked accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchUsersLab()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={exportUsersCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Users CSV
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-2.5 text-xs font-semibold text-[#15803D]">
          {toast}
        </div>
      )}

      {/* 4 Real-Time KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 btr-tab-enter">
        <SpotlightCard
          spotlightColor="rgba(2, 132, 199, 0.12)"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              Total Platform Users
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-[#0F172A]">
            {kpis.totalPlatformUsers}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Combined learners &amp; lab sessions
          </p>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(2, 132, 199, 0.14)"
          className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0369A1]">
              Free Practice Lab Users
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#0284C7]">
              <FlaskConical className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-[#0F172A]">
            {kpis.freeLabUsers}
          </p>
          <p className="mt-1 text-[11px] text-[#0369A1]">
            Practicing in sandboxes &amp; drills
          </p>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(16, 185, 129, 0.14)"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">
              30-Day Free Trial (Days 1–5)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-[#0F172A]">
            {kpis.freeTrackUsers}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Signed-up learners on free days
          </p>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(245, 158, 11, 0.16)"
          className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#713F12]">
              30-Day Paid Unlocked (Days 6–30)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#B45309]">
              <Crown className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-[#0F172A]">
            {kpis.paidTrackUsers}
          </p>
          <p className="mt-1 text-[11px] text-[#713F12]">
            Unlocked via Book 01 or Admin
          </p>
        </SpotlightCard>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5 xl:flex-nowrap">
          {(
            [
              { id: "all", label: `All Users (${users.length})` },
              {
                id: "free_lab",
                label: `Free Practice Lab (${kpis.freeLabUsers})`,
              },
              {
                id: "free_track",
                label: `30-Day Free (Days 1–5) (${kpis.freeTrackUsers})`,
              },
              {
                id: "paid_track",
                label: `30-Day Paid (Days 6–30) (${kpis.paidTrackUsers})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterTab(t.id)}
              className={`whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                filterTab === t.id
                  ? "bg-[#0F172A] text-white"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveOnly((prev) => !prev)}
            className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
              activeOnly
                ? "border-[#10B981] bg-[#DCFCE7] text-[#15803D]"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                activeOnly ? "bg-[#10B981]" : "bg-slate-400"
              }`}
            />
            Active Only
          </button>
        </div>

        <div className="relative w-full shrink-0 lg:w-48 xl:w-52">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 pl-8 pr-2.5 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Real-Time Users Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E2E8F0] text-left text-xs">
            <thead className="bg-[#F8FAFC] font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">User / Session</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Segment</th>
                <th className="px-4 py-3">Practice Lab</th>
                <th className="px-4 py-3">30-Day XP &amp; Streak</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#64748B]">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#0284C7]" />
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#64748B]">
                    No users or lab sessions match your filter yet.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#0F172A]">{row.name}</p>
                      <p className="font-mono text-[11px] text-[#64748B]">
                        {row.email || row.sessionId || "Guest Session"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      {row.isOnline ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                          <span className="h-2 w-2 rounded-full bg-slate-500" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.segment === "paid_track" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#FACC15] bg-[#FEFCE8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#854D0E]">
                          <Crown className="h-3 w-3" />
                          {row.readyToStart
                            ? "Verified Buyer • Ready to Start"
                            : `30-Day Paid • Day ${Math.min(30, row.unlockedDay)}/30`}
                        </span>
                      ) : row.segment === "free_track" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                          30-Day Free • Day {Math.min(5, row.unlockedDay)}/5
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0369A1]">
                          Free Practice Lab
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#E2E8F0]">
                          <div
                            className="h-full rounded-full bg-[#0284C7]"
                            style={{ width: `${row.labPercent}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-[#0F172A]">
                          {row.labPercent}% ({row.labChallengesDone})
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {row.userId ? (
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="font-bold text-[#0F172A]">
                            {row.xp} XP
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                            <Flame className="h-3 w-3" />
                            {row.streak}d
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-[#64748B]">
                      {formatRelativeTime(row.lastActiveAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {row.userId ? (
                        <button
                          type="button"
                          disabled={togglingId === row.userId}
                          onClick={() => void handleTogglePro(row)}
                          className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-bold transition ${
                            row.isProUnlocked
                              ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : "border border-[#86EFAC] bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]"
                          }`}
                        >
                          {togglingId === row.userId
                            ? "Updating..."
                            : row.isProUnlocked
                            ? "Revoke Paid"
                            : "Grant Paid"}
                        </button>
                      ) : row.segment === "paid_track" || row.isProUnlocked ? (
                        <span className="inline-flex items-center rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                          PRO Active
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] font-medium text-[#475569]">
                          Guest
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

