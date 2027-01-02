"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type {
  EbookOrder,
  NewsletterSubscriber,
  OrderStatus,
  ResourceLead,
} from "@/lib/storage";
import { SpotlightCard } from "@/components/MotionPrimitives";
import type { BlogPostMeta } from "@/lib/blog";
import type { EbookItem } from "@/lib/config";
import type { FreeResourceItem } from "@/lib/catalog";
import type { CouponItem } from "@/lib/coupons";
import type { SaleEventConfig } from "@/lib/sale-events";
import type { FreePdfDownloadEvent } from "@/app/api/vault/track-download/route";
import { AdminBlogManager } from "@/components/AdminBlogManager";
import {
  AdminEbooksManager,
  AdminFreeResourcesManager,
} from "@/components/AdminCatalogManager";
import { AdminEventsAndCouponsManager } from "@/components/AdminEventsAndCouponsManager";
import { AdminLearningManager } from "@/components/AdminLearningManager";
import { AdminUsersLabManager } from "@/components/AdminUsersLabManager";
import { isValidEmail } from "@/lib/validation";

type AdminSection =
  | "overview"
  | "orders"
  | "ebooks"
  | "coupons"
  | "free-pdfs"
  | "users-lab"
  | "learning"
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
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | OrderStatus
  >("all");

  const [orders, setOrders] = useState<EbookOrder[]>([]);
  const [ebooks, setEbooks] = useState<Array<EbookItem & { pdfName?: string }>>(
    []
  );
  const [freeResources, setFreeResources] = useState<FreeResourceItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostMeta[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [leads, setLeads] = useState<ResourceLead[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [saleEvent, setSaleEvent] = useState<SaleEventConfig | null>(null);
  const [vaultDownloads, setVaultDownloads] = useState<FreePdfDownloadEvent[]>([]);
  const [downloadCountsByResource, setDownloadCountsByResource] = useState<
    Record<string, number>
  >({});
  const [totalPdfDownloads, setTotalPdfDownloads] = useState<number>(0);
  const [audienceTab, setAudienceTab] = useState<"all" | "downloads">("all");
  const [pdfFilter, setPdfFilter] = useState<string>("all");
  const [overviewStats, setOverviewStats] = useState<{
    learners: { total: number; free: number; pro: number };
    certificatesCount: number;
    learningDaysCount: number;
  }>({
    learners: { total: 0, free: 0, pro: 0 },
    certificatesCount: 0,
    learningDaysCount: 30,
  });
  const [usersLabCount, setUsersLabCount] = useState<number>(0);
  const [usersLabKpis, setUsersLabKpis] = useState<{
    totalPlatformUsers: number;
    freeLabUsers: number;
    freeTrackUsers: number;
    paidTrackUsers: number;
    onlineNow: number;
  }>({
    totalPlatformUsers: 0,
    freeLabUsers: 0,
    freeTrackUsers: 0,
    paidTrackUsers: 0,
    onlineNow: 0,
  });
  const [loadingData, setLoadingData] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const fetchAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ordRes, ebRes, cpnRes, saleRes, freeRes, blogRes, subRes, leadRes, statsRes, usersLabRes, dlRes] =
        await Promise.all([
          fetch("/api/orders", { cache: "no-store" }),
          fetch("/api/ebooks", { cache: "no-store" }),
          fetch("/api/coupons", { cache: "no-store" }),
          fetch("/api/sale-events", { cache: "no-store" }),
          fetch("/api/free-resources", { cache: "no-store" }),
          fetch("/api/blog", { cache: "no-store" }),
          fetch("/api/subscribers", { cache: "no-store" }),
          fetch("/api/leads", { cache: "no-store" }),
          fetch("/api/admin/overview-stats", { cache: "no-store" }),
          fetch("/api/admin/users-lab", { cache: "no-store" }),
          fetch("/api/vault/track-download", { cache: "no-store" }),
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
      if (cpnRes.ok) {
        const d = (await cpnRes.json()) as { coupons: CouponItem[] };
        setCoupons(d.coupons || []);
      }
      if (saleRes.ok) {
        const d = (await saleRes.json()) as { saleEvent: SaleEventConfig };
        setSaleEvent(d.saleEvent || null);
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
      if (statsRes.ok) {
        const d = (await statsRes.json()) as {
          learners: { total: number; free: number; pro: number };
          certificatesCount: number;
          learningDaysCount: number;
        };
        if (d.learners) {
          setOverviewStats(d);
        }
      }
      if (usersLabRes.ok) {
        const d = (await usersLabRes.json()) as {
          kpis?: {
            totalPlatformUsers: number;
            freeLabUsers: number;
            freeTrackUsers: number;
            paidTrackUsers: number;
            onlineNow: number;
          };
        };
        if (d.kpis) {
          setUsersLabKpis(d.kpis);
          setUsersLabCount(d.kpis.totalPlatformUsers);
        }
      }
      if (dlRes.ok) {
        const d = (await dlRes.json()) as {
          downloads?: FreePdfDownloadEvent[];
          countsByResourceId?: Record<string, number>;
          totalDownloads?: number;
        };
        if (Array.isArray(d.downloads)) setVaultDownloads(d.downloads);
        if (d.countsByResourceId) setDownloadCountsByResource(d.countsByResourceId);
        if (typeof d.totalDownloads === "number") setTotalPdfDownloads(d.totalDownloads);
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
    if (!isValidEmail(email)) {
      setLoginError("Please enter a valid admin email address.");
      return;
    }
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

  async function handleCopyDeliveryEmail(order: EbookOrder) {
    const matchedBook = ebooks.find((b) => b.id === order.book_id);
    const rawLink = matchedBook?.downloadUrl || "/track-order";
    const fullLink = rawLink.startsWith("http")
      ? rawLink
      : `${window.location.origin}${rawLink}`;
    const orderLine = order.order_code
      ? `Order ID: #${order.order_code} | `
      : "";
    const emailBody = `Hi ${order.name},

Thank you for your order with Bug to Release!

Your payment (${orderLine}${order.payment_method} • TrxID: ${order.transaction_id}) has been verified.

Book: ${order.book_title}
Download Link: ${fullLink}

You can also track and download anytime at: ${window.location.origin}/track-order

If you have any questions or need help accessing your PDF, just reply to this email.

Happy Testing,
Bug to Release`;

    try {
      await navigator.clipboard.writeText(emailBody);
      setToast("Copied!");
      setTimeout(() => setToast(""), 3000);
    } catch {
      setToast("Could not copy to clipboard.");
      setTimeout(() => setToast(""), 3000);
    }
  }

  async function handleDeleteOrder(order: EbookOrder) {
    if (!window.confirm("Are you sure you want to delete this test record?")) {
      return;
    }
    setUpdatingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== order.id));
        setToast(`Deleted order ${order.transaction_id}.`);
        setTimeout(() => setToast(""), 3000);
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleResetDownloads(order: EbookOrder) {
    setUpdatingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_downloads" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: EbookOrder };
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? data.order : o))
        );
        setToast(
          `Reset download counter (0/5) for ${order.email}.`
        );
        setTimeout(() => setToast(""), 4000);
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteSubscriber(sub: NewsletterSubscriber) {
    if (!window.confirm("Are you sure you want to delete this test record?")) {
      return;
    }
    setUpdatingId(sub.id);
    try {
      const res = await fetch(
        `/api/subscribers?id=${encodeURIComponent(sub.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setSubscribers((prev) => prev.filter((s) => s.id !== sub.id));
        setToast(`Deleted subscriber ${sub.email}.`);
        setTimeout(() => setToast(""), 3000);
      }
    } finally {
      setUpdatingId(null);
    }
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
          const linkPath = matchedBook?.downloadUrl || "/track-order";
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
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#06B6D4] via-[#0284C7] to-[#0EA5E9]">
        {/* Soft glowing orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#FEF08A]/25 blur-3xl" />

        {/* Frosted Top Bar */}
        <header className="relative z-10 border-b border-white/20 bg-white/10 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5 font-mono text-base font-bold text-white">
              <div className="h-8 w-8 overflow-hidden rounded-lg bg-white p-0.5 shadow-sm">
                <Image
                  src="/logo.png"
                  alt="Bug to Release"
                  width={32}
                  height={32}
                  className="h-full w-full object-contain rounded-md"
                />
              </div>
              <span>
                <span className="text-[#FEF08A]">&lt;</span> Bug to Release{" "}
                <span className="text-[#A7F3D0]">/&gt;</span>
              </span>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-[#0369A1]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        {/* Centered Sleek Login Modal */}
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-sm items-center px-4 py-12">
          <div className="w-full rounded-[2rem] border border-white/60 bg-white/90 p-8 shadow-2xl shadow-sky-950/25 backdrop-blur-2xl sm:p-9">
            {/* Circular Top Icon */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#06B6D4] to-[#0284C7] shadow-lg shadow-sky-500/30">
                <ShieldCheck className="h-8 w-8 text-white" />
              </div>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-[#0F172A]">
                Admin Login
              </h1>
              <p className="mt-1 text-xs text-[#64748B]">
                Bug to Release • Protected Console
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="email"
                  required
                  aria-label="Admin Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Admin Email"
                  className="w-full rounded-full border border-[#E2E8F0] bg-[#F1F5F9] py-3 pl-11 pr-4 text-sm text-[#0F172A] placeholder-[#64748B] transition focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0284C7]/10"
                />
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  aria-label="Admin Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-full border border-[#E2E8F0] bg-[#F1F5F9] py-3 pl-11 pr-11 text-sm text-[#0F172A] placeholder-[#64748B] transition focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0284C7]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] transition hover:text-[#0F172A]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {loginError && (
                <p className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-center text-xs font-medium text-rose-600">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#06B6D4] to-[#0284C7] px-4 py-3 text-sm font-bold tracking-wide text-white shadow-lg shadow-sky-500/30 transition hover:from-[#0891B2] hover:to-[#0369A1] disabled:opacity-60"
              >
                {loggingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Log In"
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
  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      orderStatusFilter === "all" || o.status === orderStatusFilter;
    const matchesSearch =
      !q ||
      (o.order_code || "").includes(q.replace(/^#/, "")) ||
      o.name.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.transaction_id.toLowerCase().includes(q) ||
      o.book_title.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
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
    { id: "ebooks", label: "Books & Pricing", icon: BookOpen, count: ebooks.length },
    { id: "coupons", label: "Events & Coupons", icon: Tag, count: coupons.length },
    {
      id: "free-pdfs",
      label: "Free PDFs",
      icon: Sparkles,
      count: freeResources.length,
    },
    {
      id: "users-lab",
      label: "Users & Lab",
      icon: GraduationCap,
      count: usersLabCount,
    },
    {
      id: "learning",
      label: "Learning Track",
      icon: BookOpen,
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

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Brand Header */}
      <div className="flex shrink-0 items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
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

      {/* Workspace Menu (independently scrollable if viewport is short) */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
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
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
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

      {/* Sidebar Footer — always pinned at bottom */}
      <div className="shrink-0 border-t border-[#E2E8F0] bg-white p-4 space-y-2">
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
    <div className="flex min-h-screen overflow-x-clip bg-[#F8FAFC]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <div className="sticky top-0 h-screen">
          {renderSidebarContent()}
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
            {renderSidebarContent()}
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
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          {toast && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {toast}
            </div>
          )}

          {/* OVERVIEW SECTION */}
          {activeSection === "overview" && (
            <div className="space-y-8 btr-tab-enter">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <div className="btr-shiny-pill inline-flex items-center gap-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-semibold text-[#15803D]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#15803D]" />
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
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#075985]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Leads CSV
                  </button>
                </div>
              </div>

              {/* Unified 10-Card KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {/* Row 1 */}
                <SpotlightCard
                  spotlightColor="rgba(16, 185, 129, 0.14)"
                  className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#86EFAC] hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter("verified");
                      setActiveSection("orders");
                    }}
                    className="h-full w-full p-5 text-left"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7]">
                      <DollarSign className="h-5 w-5 text-[#15803D]" />
                    </div>
                    <p className="mt-4 text-xs font-medium text-[#64748B]">
                      Verified Revenue (BDT)
                    </p>
                    <p className="mt-1 font-mono text-2xl font-extrabold text-[#15803D]">
                      ৳{verifiedRevenue}
                    </p>
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      {verifiedCount} verified e-book{" "}
                      {verifiedCount === 1 ? "sale" : "sales"}
                    </p>
                  </button>
                </SpotlightCard>

                <SpotlightCard
                  spotlightColor="rgba(245, 158, 11, 0.16)"
                  className="rounded-2xl border border-[#FACC15] bg-[#FEFCE8] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter("pending");
                      setActiveSection("orders");
                    }}
                    className="h-full w-full p-5 text-left"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
                      <Clock className="h-5 w-5 text-[#B45309]" />
                    </div>
                  <p className="mt-4 text-xs font-medium text-[#713F12]">
                    Pending Verifications
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {pendingCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#713F12]">
                    bKash / Rocket TrxIDs awaiting check
                  </p>
                </button>
                </SpotlightCard>

                <button
                  type="button"
                  onClick={() => {
                    setOrderStatusFilter("all");
                    setActiveSection("orders");
                  }}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE]">
                    <ShoppingBag className="h-5 w-5 text-[#0284C7]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    E-Book Orders
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {orders.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {verifiedCount} verified • {pendingCount} pending
                  </p>
                </button>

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
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {ebooks.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Manage titles, prices &amp; PDFs
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("users-lab")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF]">
                    <GraduationCap className="h-5 w-5 text-[#4F46E5]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Users &amp; Lab
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {usersLabKpis.totalPlatformUsers || usersLabCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {usersLabKpis.freeLabUsers} Lab • {usersLabKpis.freeTrackUsers} Free • {usersLabKpis.paidTrackUsers} Paid
                  </p>
                </button>

                {/* Row 2 */}
                <button
                  type="button"
                  onClick={() => setActiveSection("users-lab")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7]">
                    <Award className="h-5 w-5 text-[#15803D]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Certificates Issued
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {overviewStats.certificatesCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Verified Practice Lab graduates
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
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {freeResources.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    📥 {totalPdfDownloads} total PDF downloads
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("audience")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE]">
                    <Users className="h-5 w-5 text-[#0369A1]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Subscribers &amp; Leads
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {audienceTotal}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {subscribers.length} subs • {leads.length} leads • 📥 {totalPdfDownloads}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("learning")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF9C3]">
                    <BookOpen className="h-5 w-5 text-[#854D0E]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    30-Day Track
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {overviewStats.learningDaysCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Curriculum days (1–5 Free, 6–30 PRO)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection("blog")}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-xs transition hover:border-[#38BDF8]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE]">
                    <FileText className="h-5 w-5 text-[#0284C7]" />
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#64748B]">
                    Blog Posts
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#0F172A]">
                    {blogPosts.length}
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Published SQA articles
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
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h1 className="text-xl font-bold text-[#0F172A]">
                    E-Book Orders ({filteredOrders.length})
                  </h1>
                  <p className="text-xs text-[#64748B]">
                    Verify bKash/Rocket Transaction IDs, copy delivery emails,
                    or clean up test records.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(["all", "pending", "verified", "rejected"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold capitalize transition ${
                          orderStatusFilter === st
                            ? "bg-[#0284C7] text-white shadow-xs"
                            : "border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#38BDF8]"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by customer email, name, or TrxID..."
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
                {/* Mobile Card View */}
                <div className="divide-y divide-[#E2E8F0] md:hidden">
                  {filteredOrders.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-[#64748B]">
                      No matching orders found.
                    </p>
                  ) : (
                    filteredOrders.map((order) => (
                      <div key={order.id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F172A]">
                              {order.name}
                            </p>
                            <p className="break-all text-xs text-[#334155]">
                              {order.email}
                            </p>
                            <p className="font-mono text-xs text-[#64748B]">
                              {order.whatsapp}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                              order.status === "verified"
                                ? "bg-[#DCFCE7] text-[#15803D]"
                                : order.status === "rejected"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-[#FEF9C3] text-[#713F12]"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-1">
                          <p className="font-semibold text-[#0F172A]">
                            {order.book_title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 font-mono">
                            {order.order_code && (
                              <span className="font-bold text-[#0F172A]">
                                #{order.order_code}
                              </span>
                            )}
                            <span className="font-bold text-[#0284C7]">
                              {order.transaction_id}
                            </span>
                            <span className="text-[#334155]">
                              • {order.payment_method} (৳{order.amount_bdt})
                            </span>
                          </div>
                          {order.coupon_code && (
                            <span className="inline-block whitespace-nowrap rounded bg-[#E0F2FE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
                              {order.coupon_code} (-৳{order.discount_amount ?? 0})
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Change status for ${order.transaction_id}`}
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) =>
                              handleStatusChange(
                                order,
                                e.target.value as OrderStatus,
                                false
                              )
                            }
                            className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="verified">Verified</option>
                            <option value="rejected">Rejected</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleCopyDeliveryEmail(order)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1.5 text-xs font-semibold text-[#0369A1] transition hover:bg-[#E0F2FE]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy Delivery Email
                          </button>

                          {order.status === "verified" && (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleResetDownloads(order)}
                              title="Reset 5-download cap to 0/5"
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                            >
                              Reset Downloads ({order.download_count ?? 0}/5)
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={updatingId === order.id}
                            onClick={() => handleDeleteOrder(order)}
                            title="Delete Order"
                            className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto md:block">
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
                              {order.coupon_code && (
                                <span className="mt-1 inline-block rounded bg-[#E0F2FE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
                                  {order.coupon_code} (-৳
                                  {order.discount_amount ?? 0})
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 font-mono text-xs font-bold text-[#0284C7]">
                              {order.order_code && (
                                <span className="mb-1 block text-[#0F172A]">
                                  #{order.order_code}
                                </span>
                              )}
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
                              <div className="inline-flex flex-wrap items-center justify-end gap-2">
                                <select
                                  aria-label={`Change status for ${order.transaction_id}`}
                                  value={order.status}
                                  disabled={updatingId === order.id}
                                  onChange={(e) =>
                                    handleStatusChange(
                                      order,
                                      e.target.value as OrderStatus,
                                      false
                                    )
                                  }
                                  className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="verified">Verified</option>
                                  <option value="rejected">Rejected</option>
                                </select>

                                <button
                                  type="button"
                                  onClick={() => handleCopyDeliveryEmail(order)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1.5 text-xs font-semibold text-[#0369A1] transition hover:bg-[#E0F2FE]"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                  Copy Delivery Email
                                </button>

                                {order.status === "verified" && (
                                  <button
                                    type="button"
                                    disabled={updatingId === order.id}
                                    onClick={() => handleResetDownloads(order)}
                                    title="Reset 5-download cap to 0/5"
                                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                                  >
                                    Reset ({order.download_count ?? 0}/5)
                                  </button>
                                )}

                                <button
                                  type="button"
                                  disabled={updatingId === order.id}
                                  onClick={() => handleDeleteOrder(order)}
                                  title="Delete Order"
                                  className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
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

          {/* EVENTS & COUPONS SECTION */}
          {activeSection === "coupons" && (
            <AdminEventsAndCouponsManager
              saleEvent={saleEvent}
              coupons={coupons}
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
              downloadCounts={downloadCountsByResource}
              totalDownloads={totalPdfDownloads}
              onRefresh={fetchAllData}
              onToast={(msg) => {
                setToast(msg);
                setTimeout(() => setToast(""), 4000);
              }}
            />
          )}

          {/* USERS & LAB ANALYTICS SECTION */}
          {activeSection === "users-lab" && (
            <AdminUsersLabManager onCountChange={setUsersLabCount} />
          )}

          {/* LEARNING TRACK SECTION */}
          {activeSection === "learning" && (
            <AdminLearningManager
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
                    Newsletter subscribers, Free QA Vault downloaders, and
                    waitlist emails.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-xl border border-[#E2E8F0] bg-white p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setAudienceTab("all")}
                      className={`rounded-lg px-3 py-1.5 transition ${
                        audienceTab === "all"
                          ? "bg-[#0F172A] text-white"
                          : "text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      Subscribers &amp; Leads
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudienceTab("downloads")}
                      className={`rounded-lg px-3 py-1.5 transition ${
                        audienceTab === "downloads"
                          ? "bg-[#0284C7] text-white"
                          : "text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      📥 Free PDF Downloads ({vaultDownloads.length})
                    </button>
                  </div>

                  {audienceTab === "downloads" ? (
                    <button
                      type="button"
                      onClick={() => {
                        const filtered = vaultDownloads.filter((d) =>
                          pdfFilter === "all" ? true : d.resource_id === pdfFilter
                        );
                        const headers = [
                          "Downloader Name",
                          "Downloader Email",
                          "PDF Title",
                          "Conversion Status",
                          "Downloaded At",
                        ];
                        const rows = filtered.map((d) => [
                          d.user_name,
                          d.user_email,
                          d.resource_title,
                          d.boughtBook01 ? "Bought Book 01" : "Lead Only",
                          d.downloaded_at,
                        ]);
                        const csv = [headers, ...rows]
                          .map((r) =>
                            r
                              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
                              .join(",")
                          )
                          .join("\n");
                        const blob = new Blob([csv], {
                          type: "text/csv;charset=utf-8;",
                        });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `free-pdf-downloads-${new Date().toISOString().slice(0, 10)}.csv`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-2 text-xs font-semibold text-[#15803D] transition hover:brightness-95"
                    >
                      <Download className="h-4 w-4" />
                      Export Downloads CSV
                    </button>
                  ) : (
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
              </div>

              {audienceTab === "downloads" ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                      <span>Filter by PDF:</span>
                      <select
                        value={pdfFilter}
                        onChange={(e) => setPdfFilter(e.target.value)}
                        className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                      >
                        <option value="all">
                          All PDFs ({vaultDownloads.length})
                        </option>
                        {freeResources.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.title} ({downloadCountsByResource[r.id] ?? 0})
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#0284C7]">
                      Total Recorded Downloads: {totalPdfDownloads}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-[#E2E8F0] text-left text-xs">
                        <thead className="bg-[#F8FAFC] font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                          <tr>
                            <th className="px-4 py-3">Downloader</th>
                            <th className="px-4 py-3">Downloaded PDF</th>
                            <th className="px-4 py-3">Date &amp; Time</th>
                            <th className="px-4 py-3 text-right">Conversion Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          {vaultDownloads
                            .filter((d) =>
                              pdfFilter === "all"
                                ? true
                                : d.resource_id === pdfFilter
                            )
                            .filter((d) => {
                              const q = searchQuery.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                d.user_name.toLowerCase().includes(q) ||
                                d.user_email.toLowerCase().includes(q) ||
                                d.resource_title.toLowerCase().includes(q)
                              );
                            })
                            .map((d) => (
                              <tr key={d.id} className="hover:bg-[#F8FAFC]">
                                <td className="px-4 py-3">
                                  <p className="font-bold text-[#0F172A]">
                                    {d.user_name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#64748B]">
                                    {d.user_email}
                                  </p>
                                </td>
                                <td className="px-4 py-3 font-medium text-[#0369A1]">
                                  {d.resource_title}
                                </td>
                                <td className="px-4 py-3 font-mono text-[11px] text-[#64748B]">
                                  {new Date(d.downloaded_at).toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  {d.boughtBook01 ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                                      Bought Book 01
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                                      Lead Only
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          {vaultDownloads.length === 0 && (
                            <tr>
                              <td
                                colSpan={4}
                                className="py-10 text-center text-[#64748B]"
                              >
                                No Free PDF downloads recorded yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-6 shadow-xs">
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
                          className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-all font-medium text-[#0F172A]">
                              {sub.email}
                            </p>
                            <p className="font-mono text-xs text-[#64748B]">
                              Source: {sub.source}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="font-mono text-xs text-[#64748B]">
                              {new Date(sub.created_at).toLocaleDateString()}
                            </span>
                            <button
                              type="button"
                              disabled={updatingId === sub.id}
                              onClick={() => handleDeleteSubscriber(sub)}
                              title="Delete Subscriber"
                              className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-6 shadow-xs">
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
                          className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-all font-medium text-[#0F172A]">
                              {lead.name ? `${lead.name} — ` : ""}
                              {lead.email}
                            </p>
                            <p className="break-words text-xs font-medium text-[#0284C7]">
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
          )}
        </main>
      </div>
    </div>
  );
}
