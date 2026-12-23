"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Database,
  Download,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Users,
  XCircle,
} from "lucide-react";
import type {
  EbookOrder,
  NewsletterSubscriber,
  OrderStatus,
  ResourceLead,
} from "@/lib/storage";

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<"supabase" | "local-json">(
    "local-json"
  );
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<"orders" | "audience">("orders");
  const [orders, setOrders] = useState<EbookOrder[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [leads, setLeads] = useState<ResourceLead[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const fetchAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ordRes, subRes, leadRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/subscribers"),
        fetch("/api/leads"),
      ]);
      if (ordRes.ok) {
        const d = (await ordRes.json()) as { orders: EbookOrder[] };
        setOrders(d.orders || []);
      }
      if (subRes.ok) {
        const d = (await subRes.json()) as {
          subscribers: NewsletterSubscriber[];
        };
        setSubscribers(d.subscribers || []);
      }
      if (leadRes.ok) {
        const d = (await leadRes.json()) as { leads: ResourceLead[] };
        setLeads(d.leads || []);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/admin/login");
        const data = (await res.json()) as {
          authenticated: boolean;
          storageMode: "supabase" | "local-json";
        };
        setAuthenticated(data.authenticated);
        setStorageMode(data.storageMode);
        if (data.authenticated) {
          await fetchAllData();
        }
      } finally {
        setCheckingAuth(false);
      }
    }
    void check();
  }, [fetchAllData]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        storageMode?: "supabase" | "local-json";
        error?: string;
      };
      if (!res.ok) {
        setLoginError(data.error || "Invalid password.");
        setLoggingIn(false);
        return;
      }
      setAuthenticated(true);
      if (data.storageMode) setStorageMode(data.storageMode);
      setPassword("");
      await fetchAllData();
    } catch {
      setLoginError("Network error.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setOrders([]);
    setSubscribers([]);
    setLeads([]);
  }

  async function handleStatusChange(
    order: EbookOrder,
    status: OrderStatus,
    openMailto = false
  ) {
    setUpdatingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: EbookOrder };
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? data.order : o))
        );
        setToast(
          status === "verified"
            ? `Verified ${order.transaction_id} for ${order.name}.`
            : `Updated ${order.transaction_id} to ${status}.`
        );
        setTimeout(() => setToast(""), 4000);

        if (openMailto && status === "verified") {
          const subject = encodeURIComponent(
            `[Bug to Release] Your E-Book Download Link — ${order.book_title}`
          );
          const body = encodeURIComponent(
            `Hi ${order.name},\n\nThank you for purchasing "${order.book_title}" via ${order.payment_method} (TrxID: ${order.transaction_id}).\n\nYour payment is verified! You can download your copy here:\n${window.location.origin}/downloads/50-real-world-qa-devtools-checklist.pdf\n\nHappy testing!\nMd. Rakibul Islam (Shahriar Mahmud)\nBug to Release`
          );
          window.open(`mailto:${order.email}?subject=${subject}&body=${body}`);
        }
      }
    } finally {
      setUpdatingId(null);
    }
  }

  function exportCsv() {
    const rows = [
      ["Type", "Name", "Email", "Source / Resource", "Date"],
      ...subscribers.map((s) => [
        "Subscriber",
        "",
        s.email,
        s.source,
        s.created_at,
      ]),
      ...leads.map((l) => [
        "Lead",
        l.name || "",
        l.email,
        l.resource_name,
        l.created_at,
      ]),
    ];

    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bug-to-release-audience-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#818CF8]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[#1F2937] bg-[#111827] p-8 shadow-2xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/10">
            <Lock className="h-6 w-6 text-[#818CF8]" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            Enter your <code className="font-mono text-gray-200">ADMIN_PASSWORD</code>{" "}
            to manage e-book orders, bKash/Rocket TrxIDs, and subscriber leads.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-300">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#6366F1] focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {loggingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Unlock Dashboard"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const verifiedRevenue = orders
    .filter((o) => o.status === "verified")
    .reduce((acc, o) => acc + o.amount_bdt, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1F2937] pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#10B981]" />
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Bug to Release Admin
            </h1>
          </div>
          <p className="mt-1 flex items-center gap-2 font-mono text-xs text-gray-400">
            <Database className="h-3.5 w-3.5 text-[#818CF8]" />
            Storage Mode:{" "}
            <span className="text-gray-200">
              {storageMode === "supabase"
                ? "Supabase PostgreSQL"
                : "Local JSON Fallback (/data/*.json)"}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchAllData()}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3.5 py-2 text-xs font-medium text-gray-200 transition hover:border-[#6366F1]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3.5 py-2 text-xs font-medium text-rose-300 transition hover:border-rose-500/50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 text-sm text-[#10B981]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="font-mono text-xs text-gray-400">Total Orders</p>
          <p className="mt-2 text-2xl font-bold text-white">{orders.length}</p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="font-mono text-xs text-gray-400">
            Pending Verification
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-400">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="font-mono text-xs text-gray-400">Verified Revenue</p>
          <p className="mt-2 text-2xl font-bold text-[#10B981]">
            ৳{verifiedRevenue}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="font-mono text-xs text-gray-400">
            Subscribers &amp; Leads
          </p>
          <p className="mt-2 text-2xl font-bold text-[#818CF8]">
            {subscribers.length + leads.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex rounded-xl border border-[#1F2937] bg-[#111827] p-1">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "orders"
                ? "bg-[#7C3AED] text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            E-Book Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("audience")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "audience"
                ? "bg-[#7C3AED] text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            Subscribers &amp; Leads ({subscribers.length + leads.length})
          </button>
        </div>

        {activeTab === "audience" && (
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-2 text-xs font-semibold text-[#10B981] transition hover:bg-[#10B981]/20"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        )}
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#1F2937] bg-[#111827]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1F2937] bg-[#0B0F19] font-mono text-xs uppercase text-gray-400">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Book</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">TrxID</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2937]">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-gray-400"
                    >
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#0B0F19]/40">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-white">{order.name}</p>
                        <p className="text-xs text-gray-400">{order.email}</p>
                        <p className="font-mono text-xs text-gray-500">
                          {order.whatsapp}
                        </p>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <p className="font-medium text-gray-200">
                          {order.book_title}
                        </p>
                        <p className="font-mono text-xs text-gray-500">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                            order.payment_method === "bKash"
                              ? "bg-pink-500/15 text-pink-300"
                              : order.payment_method === "Rocket"
                              ? "bg-purple-500/15 text-purple-300"
                              : "bg-orange-500/15 text-orange-300"
                          }`}
                        >
                          {order.payment_method}
                        </span>
                        <p className="mt-1 font-mono text-xs text-white">
                          ৳{order.amount_bdt}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-[#A78BFA]">
                        {order.transaction_id}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                            order.status === "verified"
                              ? "bg-[#10B981]/15 text-[#10B981]"
                              : order.status === "rejected"
                              ? "bg-rose-500/15 text-rose-400"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {order.status !== "verified" && (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() =>
                                handleStatusChange(order, "verified", true)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-[#062218] transition hover:brightness-110 disabled:opacity-50"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Verify &amp; Send Link
                            </button>
                          )}
                          {order.status === "pending" && (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() =>
                                handleStatusChange(order, "rejected", false)
                              }
                              title="Reject Order"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0F19] px-2.5 py-1.5 text-xs text-rose-400 hover:border-rose-500/50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subscribers & Leads Tab */}
      {activeTab === "audience" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Newsletter Subscribers */}
          <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#818CF8]" />
              <h2 className="text-lg font-bold text-white">
                Newsletter Subscribers ({subscribers.length})
              </h2>
            </div>
            <div className="mt-4 divide-y divide-[#1F2937]">
              {subscribers.length === 0 ? (
                <p className="py-6 text-sm text-gray-400">
                  No subscribers yet.
                </p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-white">{sub.email}</p>
                      <p className="font-mono text-xs text-gray-500">
                        Source: {sub.source}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-gray-400">
                      {new Date(sub.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lead Magnets & Waitlists */}
          <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#10B981]" />
              <h2 className="text-lg font-bold text-white">
                Free Vault &amp; Waitlist Leads ({leads.length})
              </h2>
            </div>
            <div className="mt-4 divide-y divide-[#1F2937]">
              {leads.length === 0 ? (
                <p className="py-6 text-sm text-gray-400">No leads yet.</p>
              ) : (
                leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-white">
                        {lead.name ? `${lead.name} — ` : ""}
                        {lead.email}
                      </p>
                      <p className="text-xs text-[#818CF8]">
                        {lead.resource_name}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-gray-400">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

