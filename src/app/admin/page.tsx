"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  X,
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

type AdminSection =
  | "overview"
  | "orders"
  | "ebooks"
  | "free-pdfs"
  | "blog"
  | "audience";

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<"supabase" | "local-json">(
    "local-json"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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
          fetch("/api/orders", { cache: "no-store" }),
          fetch("/api/ebooks", { cache: "no-store" }),
          fetch("/api/free-resources", { cache: "no-store" }),
          fetch("/api/blog", { cache: "no-store" }),
          fetch("/api/subscribers", { cache: "no-store" }),
          fetch("/api/leads", { cache: "no-store" }),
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
    if (!authenticated) return;
    const timer = setInterval(() => {
      void fetchAllData();
    }, 15000);
    return () => clearInterval(timer);
  }, [authenticated, fetchAllData]);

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
        body: JSON.stringify({ email: email.trim(), password }),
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
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-7 w-7 animate-spin text-[#0284C7]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-white to-[#FEFCE8] bg-qa-grid">
        {/* Ambient Glassmorphism Background Orbs */}
        <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[#7DD3FC]/45 blur-3xl" />
        <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#FEF08A]/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-[#A7F3D0]/45 blur-3xl" />

        {/* Frosted Top Bar */}
        <header className="relative z-10 border-b border-white/60 bg-white/55 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5 font-mono text-base font-bold text-[#0F172A]">
              <div className="h-8 w-8 overflow-hidden rounded-lg border border-white bg-white/90 p-0.5 shadow-xs">
                <Image
                  src="/logo.png"
                  alt="Bug to Release"
                  width={32}
                  height={32}
                  className="h-full w-full object-contain rounded-md"
                />
              </div>
              <span>
                <span className="text-[#0284C7]">&lt;</span> Bug to Release{" "}
                <span className="text-[#15803D]">/&gt;</span>
              </span>
              <span className="rounded-full border border-[#38BDF8]/50 bg-[#E0F2FE]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                Admin
              </span>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs backdrop-blur-sm transition hover:border-[#0284C7] hover:text-[#0284C7]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        {/* Centered Transparent Glassmorphism Login Modal */}
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-12">
          <div className="w-full rounded-3xl border border-white/80 bg-white/65 p-8 shadow-2xl shadow-sky-900/10 ring-1 ring-[#BAE6FD]/60 backdrop-blur-2xl sm:p-9">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#38BDF8]/50 bg-gradient-to-br from-[#E0F2FE] to-white shadow-md">
                <ShieldCheck className="h-7 w-7 text-[#0284C7]" />
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7]/80 px-3 py-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#15803D]" />
                Protected Workspace
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Admin Console
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Sign in with your verified admin email and password to manage
                orders, e-books, blog posts &amp; leads.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="bugtorelease@gmail.com"
                    className="w-full rounded-xl border border-[#CBD5E1]/90 bg-white/80 py-2.5 pl-10 pr-3.5 text-sm text-[#0F172A] placeholder-[#64748B] backdrop-blur-xs transition focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0284C7]/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Admin Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-[#CBD5E1]/90 bg-white/80 py-2.5 pl-10 pr-10 text-sm text-[#0F172A] placeholder-[#64748B] backdrop-blur-xs transition focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0284C7]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] transition hover:text-[#0F172A]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50/90 px-3 py-2 text-xs font-medium text-rose-600">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0284C7]/25 transition hover:from-[#0369A1] hover:to-[#0284C7] disabled:opacity-60"
              >
                {loggingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Sign In to Console"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const verifiedCount = orders.filter((o) => o.status === "verified").length;
  const verifiedRevenue = orders
    .filter((o) => o.status === "verified")
    .reduce((acc, o) => acc + o.amount_bdt, 0);
  const audienceTotal = subscribers.length + leads.length;

  const q = searchQuery.trim().toLowerCase();
  const filteredOrders = q
    ? orders.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          o.transaction_id.toLowerCase().includes(q) ||
          o.book_title.toLowerCase().includes(q)
      )
    : orders;
  const filteredEbooks = q
    ? ebooks.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q)
      )
    : ebooks;
  const filteredResources = q
    ? freeResources.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.fileName.toLowerCase().includes(q)
      )
    : freeResources;
  const filteredPosts = q
    ? blogPosts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
    : blogPosts;
  const filteredSubscribers = q
    ? subscribers.filter(
        (s) =>
          s.email.toLowerCase().includes(q) ||
          s.source.toLowerCase().includes(q)
      )
    : subscribers;
  const filteredLeads = q
    ? leads.filter(
        (l) =>
          l.email.toLowerCase().includes(q) ||
          (l.name || "").toLowerCase().includes(q) ||
          l.resource_name.toLowerCase().includes(q)
      )
    : leads;

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "orders",
      label: "E-Book Orders",
      icon: ShoppingBag,
      count: orders.length,
    },
    { id: "ebooks", label: "E-Books", icon: BookOpen, count: ebooks.length },
    {
      id: "free-pdfs",
      label: "Free PDFs",
      icon: Sparkles,
      count: freeResources.length,
    },
    {
      id: "blog",
      label: "Blog Posts",
      icon: FileText,
      count: blogPosts.length,
    },
    {
      id: "audience",
      label: "Subscribers & Leads",
      icon: Users,
      count: audienceTotal,
    },
  ];

  const activeNav = navItems.find((n) => n.id === activeSection) || navItems[0];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <div className="h-9 w-9 overflow-hidden rounded-xl border border-[#BAE6FD] bg-[#E0F2FE] p-0.5">
            <Image
              src="/logo.png"
              alt="Bug to Release"
              width={36}
              height={36}
              className="h-full w-full object-contain rounded-lg"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-mono text-sm font-bold text-[#0F172A]">
              Bug to Release
            </p>
            <p className="text-[11px] font-medium text-[#64748B]">
              Admin Console
            </p>
          </div>
        </div>

        {/* Workspace Menu */}
        <div className="px-3 py-5">
          <p className="px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            Workspace
          </p>
          <nav className="mt-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#E0F2FE] text-[#0369A1] font-semibold shadow-2xs"
                      : "text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-[#0284C7]" : "text-[#64748B]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === "number" && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        isActive
                          ? "bg-[#0284C7] text-white"
                          : "bg-[#F1F5F9] text-[#475569]"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="border-t border-[#E2E8F0] p-4 space-y-2.5">
        <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs">
          <Database className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
          <span className="truncate font-mono text-[11px] text-[#334155]">
            {storageMode === "supabase" ? "Supabase Live" : "Local JSON"}
          </span>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-between rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-2 text-xs font-semibold text-[#0369A1] transition hover:bg-[#E0F2FE]"
        >
          <span>View Live Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="relative h-full w-64 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[#64748B] hover:text-[#0F172A]"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#334155] lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2">
                <activeNav.icon className="h-4 w-4 text-[#0284C7]" />
                <span className="text-sm font-bold text-[#0F172A]">
                  {activeNav.label}
                </span>
              </div>
            </div>

            {/* Search */}
            <div className="relative hidden w-full max-w-md md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders, books, posts, leads..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3.5 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchAllData()}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <div className="hidden items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 sm:flex">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0284C7] font-mono text-[11px] font-bold text-white">
                  B
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Bug to Release
                  </p>
                  <p className="text-[10px] text-[#64748B]">Administrator</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {toast && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {toast}
            </div>
          )}

          {/* OVERVIEW SECTION */}
          {activeSection === "overview" && (
            <div className="space-y-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#15803D]">
                    <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                    Platform Live • Overview
                  </div>
                  <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                    Welcome back, Admin
                  </h1>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Bug to Release is running smoothly. Here is your entire
                    platform at a glance.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Leads CSV
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setActiveSection("orders")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE]">
                    <ShoppingBag className="h-5 w-5 text-[#0284C7]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    E-Book Orders
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {orders.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {verifiedCount} verified • {pendingCount} pending
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("orders")}
                  className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] p-5 text-left shadow-xs transition hover:brightness-98"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
                    <ShieldCheck className="h-5 w-5 text-[#713F12]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#713F12]">
                    Pending Verification
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {pendingCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#713F12]">
                    bKash / Rocket TrxIDs awaiting check
                  </p>
                </button>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7]">
                    <CheckCircle2 className="h-5 w-5 text-[#15803D]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Verified Revenue
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#15803D]">
                    ৳{verifiedRevenue}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Completed e-book sales (BDT)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSection("ebooks")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF9C3]">
                    <BookOpen className="h-5 w-5 text-[#713F12]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    E-Books Catalog
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {ebooks.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Manage titles, prices &amp; PDFs
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("free-pdfs")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7]">
                    <Sparkles className="h-5 w-5 text-[#15803D]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Free Vault PDFs
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {freeResources.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Active lead magnet checklists
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("blog")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE]">
                    <FileText className="h-5 w-5 text-[#0369A1]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Published Blog Posts
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {blogPosts.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    MDX &amp; dynamic SQA articles
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("audience")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE]">
                    <Mail className="h-5 w-5 text-[#0284C7]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Newsletter Subscribers
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {subscribers.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Footer &amp; blog signups
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("audience")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF9C3]">
                    <Users className="h-5 w-5 text-[#713F12]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Free Vault &amp; Waitlist Leads
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {leads.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Checklist &amp; bundle waitlist leads
                  </p>
                </button>
              </div>

              {/* Recent Activity Snapshot */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      Recent E-Book Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("orders")}
                      className="text-xs font-semibold text-[#0284C7] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-[#E2E8F0]">
                    {orders.slice(0, 4).map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {o.name} • ৳{o.amount_bdt}
                          </p>
                          <p className="text-[#64748B]">{o.book_title}</p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            o.status === "verified"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : o.status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-[#FEF9C3] text-[#713F12]"
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <p className="py-6 text-center text-xs text-[#64748B]">
                        No orders yet.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      Latest Blog Articles
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("blog")}
                      className="text-xs font-semibold text-[#0284C7] hover:underline"
                    >
                      Manage posts
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-[#E2E8F0]">
                    {blogPosts.slice(0, 4).map((p) => (
                      <div
                        key={p.slug}
                        className="flex items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F172A]">
                            {p.title}
                          </p>
                          <p className="text-[#64748B]">
                            {p.category} • {p.date}
                          </p>
                        </div>
                        <a
                          href={`/blog/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 font-mono text-[11px] font-semibold text-[#0284C7] hover:underline"
                        >
                          Open ↗
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* E-BOOK ORDERS SECTION */}
          {activeSection === "orders" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#0F172A]">
                  E-Book Orders ({filteredOrders.length})
                </h1>
                <p className="text-xs text-[#64748B]">
                  Verify bKash/Rocket Transaction IDs and send download links in
                  one click.
                </p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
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
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-10 text-center text-[#64748B]"
                          >
                            No matching orders found.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((order) => (
                          <tr key={order.id} className="hover:bg-[#F8FAFC]">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-[#0F172A]">
                                {order.name}
                              </p>
                              <p className="text-xs text-[#334155]">
                                {order.email}
                              </p>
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
            </div>
          )}

          {/* E-BOOKS SECTION */}
          {activeSection === "ebooks" && (
            <AdminEbooksManager
              ebooks={filteredEbooks}
              onRefresh={fetchAllData}
              onToast={(msg) => {
                setToast(msg);
                setTimeout(() => setToast(""), 4000);
              }}
            />
          )}

          {/* FREE PDFs SECTION */}
          {activeSection === "free-pdfs" && (
            <AdminFreeResourcesManager
              resources={filteredResources}
              onRefresh={fetchAllData}
              onToast={(msg) => {
                setToast(msg);
                setTimeout(() => setToast(""), 4000);
              }}
            />
          )}

          {/* BLOG POSTS SECTION */}
          {activeSection === "blog" && (
            <AdminBlogManager
              posts={filteredPosts}
              onRefresh={fetchAllData}
              onToast={(msg) => {
                setToast(msg);
                setTimeout(() => setToast(""), 4000);
              }}
            />
          )}

          {/* SUBSCRIBERS & LEADS SECTION */}
          {activeSection === "audience" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-[#0F172A]">
                    Subscribers &amp; Leads ({audienceTotal})
                  </h1>
                  <p className="text-xs text-[#64748B]">
                    All newsletter subscribers, Free QA Vault downloads, and
                    waitlist emails.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-2 text-xs font-semibold text-[#15803D] transition hover:brightness-95"
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </button>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#0284C7]" />
                    <h2 className="text-base font-bold text-[#0F172A]">
                      Newsletter Subscribers ({filteredSubscribers.length})
                    </h2>
                  </div>
                  <div className="mt-4 divide-y divide-[#E2E8F0]">
                    {filteredSubscribers.length === 0 ? (
                      <p className="py-6 text-sm text-[#64748B]">
                        No subscribers found.
                      </p>
                    ) : (
                      filteredSubscribers.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between py-3 text-sm"
                        >
                          <div>
                            <p className="font-medium text-[#0F172A]">
                              {sub.email}
                            </p>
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

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#15803D]" />
                    <h2 className="text-base font-bold text-[#0F172A]">
                      Free Vault &amp; Waitlist Leads ({filteredLeads.length})
                    </h2>
                  </div>
                  <div className="mt-4 divide-y divide-[#E2E8F0]">
                    {filteredLeads.length === 0 ? (
                      <p className="py-6 text-sm text-[#64748B]">
                        No leads found.
                      </p>
                    ) : (
                      filteredLeads.map((lead) => (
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
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
