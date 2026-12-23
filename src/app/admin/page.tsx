"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import type {
  EbookOrder,
  NewsletterSubscriber,
  OrderStatus,
  ResourceLead,
} from "@/lib/storage";
import type { BlogPostMeta } from "@/lib/blog";
import type { EbookItem } from "@/lib/config";
import type { FreeResourceItem } from "@/lib/catalog";
import { AdminBlogManager } from "@/components/AdminBlogManager";
import {
  AdminEbooksManager,
  AdminFreeResourcesManager,
} from "@/components/AdminCatalogManager";

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<"supabase" | "local-json">(
    "local-json"
  );
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "orders" | "ebooks" | "free-pdfs" | "blog" | "audience"
  >("orders");
  const [orders, setOrders] = useState<EbookOrder[]>([]);
  const [ebooks, setEbooks] = useState<Array<EbookItem & { pdfName?: string }>>(
    []
  );
  const [freeResources, setFreeResources] = useState<FreeResourceItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostMeta[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [leads, setLeads] = useState<ResourceLead[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const fetchAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ordRes, ebRes, freeRes, blogRes, subRes, leadRes] =
        await Promise.all([
          fetch("/api/orders"),
          fetch("/api/ebooks"),
          fetch("/api/free-resources"),
          fetch("/api/blog"),
          fetch("/api/subscribers"),
          fetch("/api/leads"),
        ]);
      if (ordRes.ok) {
        const d = (await ordRes.json()) as { orders: EbookOrder[] };
        setOrders(d.orders || []);
      }
      if (ebRes.ok) {
        const d = (await ebRes.json()) as {
          ebooks: Array<EbookItem & { pdfName?: string }>;
        };
        setEbooks(d.ebooks || []);
      }
      if (freeRes.ok) {
        const d = (await freeRes.json()) as { resources: FreeResourceItem[] };
        setFreeResources(d.resources || []);
      }
      if (blogRes.ok) {
        const d = (await blogRes.json()) as { posts: BlogPostMeta[] };
        setBlogPosts(d.posts || []);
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
          const matchedBook = ebooks.find((b) => b.id === order.book_id);
          const linkPath =
            matchedBook?.downloadUrl ||
            "/downloads/mobile-app-testing-checklist.pdf";
          const subject = encodeURIComponent(
            `[Bug to Release] Your E-Book Download Link — ${order.book_title}`
          );
          const body = encodeURIComponent(
            `Hi ${order.name},\n\nThank you for purchasing "${order.book_title}" via ${order.payment_method} (TrxID: ${order.transaction_id}).\n\nYour payment is verified! You can download your copy here:\n${window.location.origin}${linkPath}\n\nHappy testing!\nBug to Release`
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
        <Loader2 className="h-7 w-7 animate-spin text-[#0284C7]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <header className="border-b border-[#E2E8F0] bg-white">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 font-mono text-base font-bold text-[#0F172A]">
              <span className="text-[#0284C7]">&lt;</span> Bug to Release{" "}
              <span className="text-[#15803D]">/&gt;</span>
              <span className="ml-1 rounded-md bg-[#E0F2FE] px-2 py-0.5 text-xs font-semibold text-[#0369A1]">
                Admin
              </span>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-16">
          <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#38BDF8] bg-[#E0F2FE]">
              <Lock className="h-6 w-6 text-[#0369A1]" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-[#0F172A]">
              Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[#334155]">
              Enter your{" "}
              <code className="font-mono font-semibold text-[#0F172A]">
                ADMIN_PASSWORD
              </code>{" "}
              to manage e-book orders, blog posts, and subscriber leads.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="text-xs text-rose-600">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1] disabled:opacity-60"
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
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const verifiedRevenue = orders
    .filter((o) => o.status === "verified")
    .reduce((acc, o) => acc + o.amount_bdt, 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Dedicated Standalone Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white shadow-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[#15803D]" />
            <div className="flex items-center gap-2 font-mono text-base font-bold text-[#0F172A] sm:text-lg">
              <span className="text-[#0284C7]">&lt;</span> Bug to Release{" "}
              <span className="text-[#15803D]">/&gt;</span>
              <span className="rounded-md bg-[#E0F2FE] px-2 py-0.5 text-xs font-semibold text-[#0369A1]">
                Admin
              </span>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] text-[#64748B] md:inline-flex">
              <Database className="h-3 w-3 text-[#0284C7]" />
              {storageMode === "supabase" ? "Supabase" : "Local JSON"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] transition hover:bg-[#BAE6FD]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => fetchAllData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[#0284C7]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#15803D]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <p className="font-mono text-xs text-[#64748B]">Total Orders</p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">
            {orders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-5 shadow-sm">
          <p className="font-mono text-xs font-medium text-[#713F12]">
            Pending Verification
          </p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A]">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] p-5 shadow-sm">
          <p className="font-mono text-xs font-medium text-[#15803D]">
            Verified Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-[#15803D]">
            ৳{verifiedRevenue}
          </p>
        </div>
        <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-5 shadow-sm">
          <p className="font-mono text-xs font-medium text-[#0369A1]">
            Subscribers &amp; Leads
          </p>
          <p className="mt-2 text-2xl font-bold text-[#0284C7]">
            {subscribers.length + leads.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "orders"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "text-[#334155] hover:text-[#0F172A]"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            E-Book Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ebooks")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "ebooks"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "text-[#334155] hover:text-[#0F172A]"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            E-Books ({ebooks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("free-pdfs")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "free-pdfs"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "text-[#334155] hover:text-[#0F172A]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Free PDFs ({freeResources.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("blog")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "blog"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "text-[#334155] hover:text-[#0F172A]"
            }`}
          >
            <FileText className="h-4 w-4" />
            Blog Posts ({blogPosts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("audience")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "audience"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "text-[#334155] hover:text-[#0F172A]"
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
            className="inline-flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-2 text-xs font-semibold text-[#15803D] transition hover:brightness-95"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        )}
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-mono text-xs uppercase text-[#64748B]">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Book</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">TrxID</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-[#64748B]"
                    >
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0F172A]">
                          {order.name}
                        </p>
                        <p className="text-xs text-[#334155]">{order.email}</p>
                        <p className="font-mono text-xs text-[#64748B]">
                          {order.whatsapp}
                        </p>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <p className="font-medium text-[#0F172A]">
                          {order.book_title}
                        </p>
                        <p className="font-mono text-xs text-[#64748B]">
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
                        <p className="mt-1 font-mono text-xs text-[#0F172A]">
                          ৳{order.amount_bdt}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-[#0284C7]">
                        {order.transaction_id}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                            order.status === "verified"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : order.status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-[#FEF9C3] text-[#713F12]"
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
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0369A1] disabled:opacity-50"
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
                              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-rose-600 hover:border-rose-300 hover:bg-rose-50"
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

      {/* E-Books Tab */}
      {activeTab === "ebooks" && (
        <AdminEbooksManager
          ebooks={ebooks}
          onRefresh={fetchAllData}
          onToast={(msg) => {
            setToast(msg);
            setTimeout(() => setToast(""), 4000);
          }}
        />
      )}

      {/* Free PDFs Tab */}
      {activeTab === "free-pdfs" && (
        <AdminFreeResourcesManager
          resources={freeResources}
          onRefresh={fetchAllData}
          onToast={(msg) => {
            setToast(msg);
            setTimeout(() => setToast(""), 4000);
          }}
        />
      )}

      {/* Blog Posts Tab */}
      {activeTab === "blog" && (
        <AdminBlogManager
          posts={blogPosts}
          onRefresh={fetchAllData}
          onToast={(msg) => {
            setToast(msg);
            setTimeout(() => setToast(""), 4000);
          }}
        />
      )}

      {/* Subscribers & Leads Tab */}
      {activeTab === "audience" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Newsletter Subscribers */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#0284C7]" />
              <h2 className="text-lg font-bold text-[#0F172A]">
                Newsletter Subscribers ({subscribers.length})
              </h2>
            </div>
            <div className="mt-4 divide-y divide-[#E2E8F0]">
              {subscribers.length === 0 ? (
                <p className="py-6 text-sm text-[#64748B]">
                  No subscribers yet.
                </p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#0F172A]">{sub.email}</p>
                      <p className="font-mono text-xs text-[#64748B]">
                        Source: {sub.source}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#64748B]">
                      {new Date(sub.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lead Magnets & Waitlists */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#15803D]" />
              <h2 className="text-lg font-bold text-[#0F172A]">
                Free Vault &amp; Waitlist Leads ({leads.length})
              </h2>
            </div>
            <div className="mt-4 divide-y divide-[#E2E8F0]">
              {leads.length === 0 ? (
                <p className="py-6 text-sm text-[#64748B]">No leads yet.</p>
              ) : (
                leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#0F172A]">
                        {lead.name ? `${lead.name} — ` : ""}
                        {lead.email}
                      </p>
                      <p className="text-xs font-medium text-[#0284C7]">
                        {lead.resource_name}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#64748B]">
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
    </div>
  );
}
