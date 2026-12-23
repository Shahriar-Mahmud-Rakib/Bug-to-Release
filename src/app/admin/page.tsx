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
        <Loader2 className="h-7 w-7 animate-spin text-[#4F46E5]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50">
            <Lock className="h-6 w-6 text-[#4F46E5]" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your{" "}
            <code className="font-mono text-slate-900">ADMIN_PASSWORD</code> to
            manage e-book orders, bKash/Rocket TrxIDs, and subscriber leads.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-600">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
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
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#059669]" />
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Bug to Release Admin
            </h1>
          </div>
          <p className="mt-1 flex items-center gap-2 font-mono text-xs text-slate-500">
            <Database className="h-3.5 w-3.5 text-[#4F46E5]" />
            Storage Mode:{" "}
            <span className="text-slate-900 font-medium">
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-[#4F46E5]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
          {toast}
        </div>
      )}

      {/* Metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="font-mono text-xs text-slate-500">Total Orders</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {orders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="font-mono text-xs text-slate-500">
            Pending Verification
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="font-mono text-xs text-slate-500">Verified Revenue</p>
          <p className="mt-2 text-2xl font-bold text-[#059669]">
            ৳{verifiedRevenue}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="font-mono text-xs text-slate-500">
            Subscribers &amp; Leads
          </p>
          <p className="mt-2 text-2xl font-bold text-[#4F46E5]">
            {subscribers.length + leads.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "orders"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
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
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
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
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        )}
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 font-mono text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Book</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">TrxID</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {order.name}
                        </p>
                        <p className="text-xs text-slate-600">{order.email}</p>
                        <p className="font-mono text-xs text-slate-500">
                          {order.whatsapp}
                        </p>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <p className="font-medium text-slate-800">
                          {order.book_title}
                        </p>
                        <p className="font-mono text-xs text-slate-500">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                            order.payment_method === "bKash"
                              ? "bg-pink-50 text-pink-700"
                              : order.payment_method === "Rocket"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-orange-50 text-orange-700"
                          }`}
                        >
                          {order.payment_method}
                        </span>
                        <p className="mt-1 font-mono text-xs text-slate-900">
                          ৳{order.amount_bdt}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-[#4F46E5]">
                        {order.transaction_id}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                            order.status === "verified"
                              ? "bg-emerald-50 text-emerald-700"
                              : order.status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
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
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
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
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-rose-600 hover:border-rose-300 hover:bg-rose-50"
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
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#4F46E5]" />
              <h2 className="text-lg font-bold text-slate-900">
                Newsletter Subscribers ({subscribers.length})
              </h2>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {subscribers.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">
                  No subscribers yet.
                </p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{sub.email}</p>
                      <p className="font-mono text-xs text-slate-500">
                        Source: {sub.source}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500">
                      {new Date(sub.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lead Magnets & Waitlists */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#059669]" />
              <h2 className="text-lg font-bold text-slate-900">
                Free Vault &amp; Waitlist Leads ({leads.length})
              </h2>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {leads.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">No leads yet.</p>
              ) : (
                leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {lead.name ? `${lead.name} — ` : ""}
                        {lead.email}
                      </p>
                      <p className="text-xs text-[#4F46E5]">
                        {lead.resource_name}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-slate-500">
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
