"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bug,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShoppingCart,
  Tag,
  Truck,
} from "lucide-react";

interface BugDef {
  id: string;
  req: string;
  title: string;
  hint: string;
}

const PLANTED_BUGS: BugDef[] = [
  {
    id: "bug-1",
    req: "REQ-01",
    title: "Login Lockout Off-by-One (Locks on 4th attempt instead of 3rd)",
    hint: "Try entering a wrong password 3 times in a row. Does it lock on the 3rd attempt as required by REQ-01?",
  },
  {
    id: "bug-2",
    req: "REQ-04",
    title: "Negative / Zero Quantity Allowed in Cart",
    hint: "Click the '-' button when quantity is 1. Does the cart stop at 1, or let you go to 0 and negative?",
  },
  {
    id: "bug-3",
    req: "REQ-04",
    title: "Max Cart Quantity (>10) Bypassed",
    hint: "Keep clicking '+' past 10. REQ-04 says max quantity is 10 per item.",
  },
  {
    id: "bug-4",
    req: "REQ-05",
    title: "Coupon SAVE10 Activates Below ৳1000",
    hint: "Try applying SAVE10 when your subtotal is between ৳900 and ৳999 (e.g., 2x Wireless Mouse = ৳950? Or 1x Mechanical Keyboard? Set qty to get ~৳900–৳999).",
  },
  {
    id: "bug-5",
    req: "REQ-05",
    title: "Coupon SAVE10 Max Cap (৳200) Exceeded",
    hint: "Increase cart subtotal above ৳2500 and apply SAVE10. Is the discount capped at ৳200?",
  },
  {
    id: "bug-6",
    req: "REQ-06",
    title: "Free Delivery Boundary Bug at Exact ৳2000",
    hint: "Make your subtotal exactly ৳2000 (e.g., 4x ৳500 Mouse or 1x ৳2000 Headset). Check if delivery fee becomes ৳0!",
  },
  {
    id: "bug-7",
    req: "DevTools",
    title: "Deliberate Console Error on Checkout",
    hint: "Open Chrome DevTools (F12 -> Console tab) and click 'Place Demo Order'.",
  },
  {
    id: "bug-8",
    req: "DevTools",
    title: "Failed API Request (404/500) in Network Tab",
    hint: "Open Chrome DevTools (F12 -> Network tab) and click 'Place Demo Order' or 'Check Live Stock'. Look for a red failed request!",
  },
];

const STORAGE_KEY = "bugtorelease_shopkori_bugs_v1";

export function ShopKoriSandbox() {
  // Bug Hunter Checklist state
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          if (Array.isArray(parsed)) setFoundIds(parsed);
        }
      } catch {
        // ignore
      }
    });
  }, []);

  function toggleFound(id: string) {
    setFoundIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function resetChecklist() {
    setFoundIds([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  // ShopKori Login Sandbox (REQ-01 with deliberate off-by-one bug: locks on 4th attempt)
  const [loginEmail, setLoginEmail] = useState("qa@shopkori.demo");
  const [loginPass, setLoginPass] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [loginStatus, setLoginStatus] = useState("");

  function handleSandboxLogin(e: FormEvent) {
    e.preventDefault();
    if (failedAttempts >= 4) {
      setLoginStatus("Account locked for 15 minutes (locked on attempt #4!).");
      return;
    }
    if (loginPass === "ShopKori@123") {
      setFailedAttempts(0);
      setLoginStatus("Logged in as QA Demo User!");
      return;
    }
    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);
    // Deliberate Bug #1: checks >= 4 instead of >= 3
    if (nextAttempts >= 4) {
      setLoginStatus(
        "Account locked for 15 minutes after 4 failed attempts."
      );
    } else {
      setLoginStatus(
        `Invalid password. Failed attempts: ${nextAttempts}/3`
      );
    }
  }

  // ShopKori Cart & Checkout Sandbox
  const [unitPrice, setUnitPrice] = useState(500);
  const [qty, setQty] = useState(1);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(false);
  const [couponMsg, setCouponMsg] = useState("");
  const [zone, setZone] = useState<"dhaka" | "outside">("dhaka");
  const [checkoutMsg, setCheckoutMsg] = useState("");

  const subtotal = unitPrice * qty;

  // Deliberate Bug #4 & #5: triggers at >= 900 instead of >= 1000, AND no 200 BDT cap!
  const discount = appliedCoupon && subtotal >= 900 ? Math.round(subtotal * 0.1) : 0;

  // Deliberate Bug #6: > 2000 instead of >= 2000 (so exact 2000 still charges delivery!)
  const deliveryFee =
    subtotal > 2000 ? 0 : zone === "dhaka" ? 60 : 120;

  const total = subtotal - discount + deliveryFee;

  function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (code !== "SAVE10") {
      setAppliedCoupon(false);
      setCouponMsg("Invalid coupon. Try SAVE10.");
      return;
    }
    // Deliberate Bug #4: allows >= 900 instead of >= 1000
    if (subtotal < 900) {
      setAppliedCoupon(false);
      setCouponMsg("SAVE10 requires minimum ৳1000 subtotal.");
      return;
    }
    setAppliedCoupon(true);
    setCouponMsg("SAVE10 applied (10% off)!");
  }

  async function handleCheckStock() {
    setCheckoutMsg("Checking live stock...");
    try {
      // Deliberate Bug #8: hits missing endpoint -> 404 in DevTools Network tab
      const res = await fetch("/api/shopkori-stock-check?sku=SK-DEMO-01");
      if (!res.ok) {
        setCheckoutMsg(`Stock check failed with HTTP ${res.status} (inspect Network tab!).`);
        return;
      }
      setCheckoutMsg("In stock!");
    } catch {
      setCheckoutMsg("Stock API failed!");
    }
  }

  async function handlePlaceDemoOrder() {
    // Deliberate Bug #7: console.error in DevTools Console
    console.error(
      "[ShopKori QA Bug] Uncaught TypeError: Cannot read properties of undefined (reading 'paymentGateway')"
    );
    // Deliberate Bug #8: failed API request in Network tab
    try {
      await fetch("/api/shopkori-checkout-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtotal, qty, discount, total }),
      });
    } catch {
      // ignore
    }
    setCheckoutMsg(
      "Demo order clicked — check Chrome DevTools Console & Network tabs for hidden bugs!"
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Back + Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Practice Lab
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            ShopKori Bug-Hunt Sandbox
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Test this mini store against REQ-01, REQ-04, REQ-05, REQ-06 and
            Chrome DevTools to find all 8 planted bugs.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#FACC15] bg-[#FEFCE8] px-4 py-3">
          <Bug className="h-5 w-5 text-[#B45309]" />
          <div>
            <p className="font-mono text-xs font-bold text-[#713F12]">
              BUGS FOUND
            </p>
            <p className="font-mono text-lg font-extrabold text-[#0F172A]">
              {foundIds.length} / {PLANTED_BUGS.length}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* LEFT: Interactive ShopKori App (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* REQ-01 Login Module */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
                <Lock className="h-4 w-4 text-[#0284C7]" />
                1. ShopKori Login (REQ-01)
              </h2>
              <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
                Spec: Lock after 3 fails
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2 text-xs text-[#0369A1]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-bold">Valid Demo Credentials:</span>
                <span className="font-mono">
                  Email: <strong className="text-[#0F172A]">qa@shopkori.demo</strong>
                </span>
                <span className="font-mono">
                  Password: <strong className="text-[#0F172A]">ShopKori@123</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoginEmail("qa@shopkori.demo");
                  setLoginPass("ShopKori@123");
                }}
                className="rounded-lg border border-[#38BDF8] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#0284C7] transition hover:bg-[#E0F2FE]"
              >
                Fill Valid
              </button>
            </div>

            <form
              onSubmit={handleSandboxLogin}
              className="grid gap-3 sm:grid-cols-3"
            >
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                aria-label="Demo login email"
                className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
              />
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Password (or wrong pass to test lock)"
                aria-label="Demo login password"
                className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0284C7]"
              >
                Test Login
              </button>
            </form>

            {loginStatus && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#0F172A]">
                <span>{loginStatus}</span>
                <button
                  type="button"
                  onClick={() => {
                    setFailedAttempts(0);
                    setLoginStatus("");
                  }}
                  className="font-mono text-[11px] font-bold text-[#0284C7] hover:underline"
                >
                  Reset Lockout
                </button>
              </div>
            )}
          </div>

          {/* REQ-04, REQ-05, REQ-06 Cart & Checkout Module */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
                <ShoppingCart className="h-4 w-4 text-[#0284C7]" />
                2. Cart, Coupon &amp; Delivery (REQ-04 / 05 / 06)
              </h2>
              <button
                type="button"
                onClick={handleCheckStock}
                className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1.5 font-mono text-[11px] font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
              >
                Check Live Stock (API)
              </button>
            </div>

            {/* Product Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  ShopKori Mechanical Gear
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {[
                    { label: "৳450 Mouse", price: 450 },
                    { label: "৳500 Pad", price: 500 },
                    { label: "৳1000 Keyboard", price: 1000 },
                  ].map((item) => (
                    <button
                      key={item.price}
                      type="button"
                      onClick={() => setUnitPrice(item.price)}
                      className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                        unitPrice === item.price
                          ? "bg-[#0284C7] text-white"
                          : "border border-[#CBD5E1] bg-white text-[#334155]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deliberate Bug #2 & #3: no min=1 or max=10 clamp! */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => q - 1)}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-slate-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-extrabold text-[#0F172A]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Coupon + Delivery Zone */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <Tag className="h-3.5 w-3.5 text-[#0284C7]" />
                  Promo Code (Try SAVE10)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="SAVE10"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs uppercase text-[#0F172A]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="shrink-0 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0284C7]"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className="text-[11px] font-medium text-[#0369A1]">
                    {couponMsg}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <Truck className="h-3.5 w-3.5 text-[#0284C7]" />
                  Delivery Zone (REQ-06)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setZone("dhaka")}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      zone === "dhaka"
                        ? "border-[#0284C7] bg-[#E0F2FE] text-[#0369A1]"
                        : "border-[#CBD5E1] bg-white text-[#334155]"
                    }`}
                  >
                    Dhaka (৳60)
                  </button>
                  <button
                    type="button"
                    onClick={() => setZone("outside")}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      zone === "outside"
                        ? "border-[#0284C7] bg-[#E0F2FE] text-[#0369A1]"
                        : "border-[#CBD5E1] bg-white text-[#334155]"
                    }`}
                  >
                    Outside (৳120)
                  </button>
                </div>
              </div>
            </div>

            {/* Totals */}
            <div className="rounded-2xl border border-[#1E293B] bg-[#0F172A] p-4 text-xs text-slate-200 space-y-2">
              <div className="flex justify-between">
                <span>
                  Subtotal ({qty} × ৳{unitPrice})
                </span>
                <span className="font-mono font-bold">৳{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#34D399]">
                <span>Coupon Discount (SAVE10)</span>
                <span className="font-mono font-bold">-৳{discount}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee (Free on ৳2000+)</span>
                <span className="font-mono font-bold">৳{deliveryFee}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold text-white">
                <span>Payable Total</span>
                <span className="font-mono text-[#F59E0B]">৳{total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceDemoOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 py-3 text-sm font-extrabold text-[#0F172A] shadow-md transition hover:brightness-105"
            >
              Place Demo Order (Triggers Console &amp; Network Bugs)
            </button>

            {checkoutMsg && (
              <p className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2 text-xs font-medium text-[#0369A1]">
                {checkoutMsg}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Bug Hunter Checklist (5 cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  Bug Hunter Checklist ({foundIds.length}/{PLANTED_BUGS.length})
                </h2>
                <p className="text-xs text-[#64748B]">
                  Saved automatically in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={resetChecklist}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#334155] hover:text-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="space-y-2.5">
              {PLANTED_BUGS.map((bug) => {
                const isFound = foundIds.includes(bug.id);
                const hintOpen = Boolean(openHints[bug.id]);
                return (
                  <div
                    key={bug.id}
                    className={`rounded-2xl border p-3.5 transition ${
                      isFound
                        ? "border-[#86EFAC] bg-[#DCFCE7]/50"
                        : "border-[#E2E8F0] bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex cursor-pointer items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isFound}
                          onChange={() => toggleFound(bug.id)}
                          className="mt-1 h-4 w-4 accent-[#10B981]"
                        />
                        <div>
                          <span className="inline-block rounded bg-[#E0F2FE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]">
                            {bug.req}
                          </span>
                          <p
                            className={`mt-1 text-xs font-bold ${
                              isFound
                                ? "text-[#15803D] line-through"
                                : "text-[#0F172A]"
                            }`}
                          >
                            {isFound ? bug.title : `Hidden Bug (${bug.req})`}
                          </p>
                        </div>
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenHints((prev) => ({
                            ...prev,
                            [bug.id]: !prev[bug.id],
                          }))
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] font-semibold text-[#334155] hover:border-[#0284C7] hover:text-[#0284C7]"
                      >
                        {hintOpen ? (
                          <Eye className="h-3 w-3" />
                        ) : (
                          <HelpCircle className="h-3 w-3" />
                        )}
                        Hint
                      </button>
                    </div>

                    {hintOpen && (
                      <p className="mt-2 rounded-xl border border-[#FDE047] bg-[#FEFCE8] px-3 py-2 text-[11px] leading-relaxed text-[#713F12]">
                        {bug.hint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {foundIds.length === PLANTED_BUGS.length && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#10B981] bg-[#ECFDF5] p-4 text-xs font-bold text-[#047857]">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Awesome! You hunted all 8 ShopKori bugs. Now practice writing a
                Bug Report in the AI Mentor!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

