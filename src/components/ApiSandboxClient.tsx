"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
} from "lucide-react";
import { PRACTICE_STORAGE_KEYS } from "@/lib/practice-progress";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface ApiChallenge {
  id: string;
  title: string;
  hint: string;
}

const API_CHALLENGES: ApiChallenge[] = [
  {
    id: "api-1",
    title: "Fetch products list (GET /api/products -> 200)",
    hint: "Select GET /api/products and click Send.",
  },
  {
    id: "api-2",
    title: "Login to get a Bearer JWT token (POST /api/login -> 200)",
    hint: "POST /api/login with email 'qa@shopkori.demo' & password 'ShopKori@123'.",
  },
  {
    id: "api-3",
    title: "Trigger 401 Unauthorized (missing/invalid Bearer token on /api/cart)",
    hint: "Clear the Authorization token and send POST /api/cart.",
  },
  {
    id: "api-4",
    title: "Test BVA cart error (POST /api/cart with qty 11 or 0 -> 422)",
    hint: "Include valid Bearer token and set qty: 11 (or 0) on POST /api/cart.",
  },
  {
    id: "api-5",
    title: "Apply valid coupon SAVE10 on ৳1000+ (POST /api/coupon -> 200)",
    hint: 'POST /api/coupon with {"code":"SAVE10","subtotal":1200}.',
  },
  {
    id: "api-6",
    title: "Catch IDOR protection (GET /api/orders/999 -> 403 Forbidden)",
    hint: "With a valid token, call GET /api/orders/999 (belongs to another user) vs 1001.",
  },
];

const MOCK_TOKEN = "eyJhbGciOiJIUzI1NiJ9.shopkori_qa_user_1001.sig";

const PRESETS: Array<{
  label: string;
  method: HttpMethod;
  endpoint: string;
  body: string;
  needsToken?: boolean;
}> = [
  {
    label: "GET Products",
    method: "GET",
    endpoint: "/api/products",
    body: "",
  },
  {
    label: "POST Login (Valid)",
    method: "POST",
    endpoint: "/api/login",
    body: JSON.stringify(
      { email: "qa@shopkori.demo", password: "ShopKori@123" },
      null,
      2
    ),
  },
  {
    label: "POST Cart (Valid)",
    method: "POST",
    endpoint: "/api/cart",
    body: JSON.stringify({ productId: "SK-101", qty: 2 }, null, 2),
    needsToken: true,
  },
  {
    label: "POST Coupon (SAVE10)",
    method: "POST",
    endpoint: "/api/coupon",
    body: JSON.stringify({ code: "SAVE10", subtotal: 1200 }, null, 2),
  },
  {
    label: "GET Order #999 (IDOR)",
    method: "GET",
    endpoint: "/api/orders/999",
    body: "",
    needsToken: true,
  },
];

export function ApiSandboxClient() {
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [endpoint, setEndpoint] = useState("/api/products");
  const [token, setToken] = useState("");
  const [lastIssuedToken, setLastIssuedToken] = useState("");
  const [bodyText, setBodyText] = useState("");

  const [status, setStatus] = useState<number | null>(null);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>("");
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(PRACTICE_STORAGE_KEYS.api);
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          if (Array.isArray(parsed)) setCompletedIds(parsed);
        }
      } catch {
        // ignore
      }
    });
  }, []);

  function markCompleted(id: string) {
    setCompletedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(PRACTICE_STORAGE_KEYS.api, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function resetChallenges() {
    setCompletedIds([]);
    try {
      localStorage.removeItem(PRACTICE_STORAGE_KEYS.api);
    } catch {
      // ignore
    }
  }

  function handleSend() {
    const start = performance.now();
    const cleanPath = endpoint.trim().split("?")[0] || "/";
    let parsedBody: Record<string, unknown> = {};

    if (method !== "GET" && bodyText.trim()) {
      try {
        parsedBody = JSON.parse(bodyText) as Record<string, unknown>;
      } catch {
        setStatus(400);
        setResponseTime(Math.round(performance.now() - start) + 8);
        setResponseJson(
          JSON.stringify(
            { error: "Bad Request: Invalid JSON syntax in request body." },
            null,
            2
          )
        );
        return;
      }
    }

    const hasValidAuth = token.trim() === MOCK_TOKEN;
    let resStatus = 404;
    let payload: unknown = {
      error: `Route ${method} ${cleanPath} not found in ShopKori API.`,
    };

    if (method === "GET" && cleanPath === "/api/products") {
      resStatus = 200;
      payload = {
        products: [
          { id: "SK-101", name: "Wireless QA Mouse", priceBdt: 500, stock: 18 },
          {
            id: "SK-102",
            name: "Mechanical Keyboard",
            priceBdt: 1200,
            stock: 7,
          },
          { id: "SK-103", name: "USB-C Hub", priceBdt: 950, stock: 0 },
        ],
      };
      markCompleted("api-1");
    } else if (method === "POST" && cleanPath === "/api/login") {
      const email = String(parsedBody.email || "").trim();
      const password = String(parsedBody.password || "");
      if (email === "qa@shopkori.demo" && password === "ShopKori@123") {
        resStatus = 200;
        setLastIssuedToken(MOCK_TOKEN);
        payload = {
          message: "Login successful",
          token: MOCK_TOKEN,
          user: { id: 1001, email },
        };
        markCompleted("api-2");
      } else {
        resStatus = 401;
        payload = { error: "Unauthorized: Invalid email or password." };
      }
    } else if (method === "POST" && cleanPath === "/api/cart") {
      if (!hasValidAuth) {
        resStatus = 401;
        payload = {
          error: "Unauthorized: Missing or invalid Bearer token.",
        };
        markCompleted("api-3");
      } else {
        const qty = Number(parsedBody.qty);
        if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
          resStatus = 422;
          payload = {
            error:
              "Unprocessable Entity: qty must be an integer between 1 and 10 (REQ-04).",
          };
          markCompleted("api-4");
        } else {
          resStatus = 201;
          payload = {
            message: "Added to cart",
            item: {
              productId: parsedBody.productId || "SK-101",
              qty,
            },
          };
        }
      }
    } else if (method === "POST" && cleanPath === "/api/coupon") {
      const code = String(parsedBody.code || "")
        .trim()
        .toUpperCase();
      const subtotal = Number(parsedBody.subtotal || 0);
      if (code !== "SAVE10") {
        resStatus = 400;
        payload = { error: "Bad Request: Invalid coupon code." };
      } else if (subtotal < 1000) {
        resStatus = 400;
        payload = {
          error: "Bad Request: SAVE10 requires minimum subtotal of 1000 BDT.",
        };
      } else {
        const discount = Math.min(200, Math.round(subtotal * 0.1));
        resStatus = 200;
        payload = {
          valid: true,
          code: "SAVE10",
          discountBdt: discount,
          finalTotalBdt: subtotal - discount,
        };
        markCompleted("api-5");
      }
    } else if (method === "GET" && cleanPath === "/api/orders/1001") {
      if (!hasValidAuth) {
        resStatus = 401;
        payload = { error: "Unauthorized: Bearer token required." };
      } else {
        resStatus = 200;
        payload = {
          id: 1001,
          userId: 1001,
          totalBdt: 1080,
          status: "delivered",
        };
      }
    } else if (method === "GET" && cleanPath === "/api/orders/999") {
      if (!hasValidAuth) {
        resStatus = 401;
        payload = { error: "Unauthorized: Bearer token required." };
      } else {
        resStatus = 403;
        payload = {
          error:
            "Forbidden (IDOR Blocked): You do not own order #999 (belongs to user #402).",
        };
        markCompleted("api-6");
      }
    }

    setStatus(resStatus);
    setResponseTime(Math.round(performance.now() - start) + 14);
    setResponseJson(JSON.stringify(payload, null, 2));
  }

  return (
    <div className="space-y-6">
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
            ShopKori Live API Playground
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Postman-style in-browser API tester (0 server cost). Test Auth,
            BVA validation, Coupons &amp; IDOR security.
          </p>
        </div>

        <div className="rounded-2xl border border-[#BAE6FD] bg-white px-4 py-3 shadow-xs">
          <p className="font-mono text-[11px] font-bold text-[#0369A1]">
            API CHALLENGES
          </p>
          <p className="font-mono text-lg font-extrabold text-[#0F172A]">
            {completedIds.length} / {API_CHALLENGES.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: Postman-style Request & Response (8 cols) */}
        <div className="space-y-5 lg:col-span-8">
          {/* Quick Presets */}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setMethod(p.method);
                  setEndpoint(p.endpoint);
                  setBodyText(p.body);
                  if (p.needsToken && !token && lastIssuedToken) {
                    setToken(lastIssuedToken);
                  }
                }}
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-mono text-[11px] font-semibold text-[#0F172A] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Request Bar */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                aria-label="HTTP Method"
                value={method}
                onChange={(e) => setMethod(e.target.value as HttpMethod)}
                className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 font-mono text-xs font-extrabold text-[#0284C7]"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="/api/products"
                className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-mono text-xs text-[#0F172A]"
              />
              <button
                type="button"
                onClick={handleSend}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0369A1] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#075985]"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </div>

            {/* Authorization Header */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#334155]">
                  <KeyRound className="h-3.5 w-3.5 text-[#0284C7]" />
                  Header: Authorization Bearer Token
                </label>
                {lastIssuedToken && (
                  <button
                    type="button"
                    onClick={() => setToken(lastIssuedToken)}
                    className="font-mono text-[11px] font-bold text-[#15803D] hover:underline"
                  >
                    Paste Login Token
                  </button>
                )}
              </div>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste JWT token from POST /api/login (optional)"
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A]"
              />
            </div>

            {/* Request JSON Body */}
            {method !== "GET" && (
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] font-bold text-[#334155]">
                  Request Body (JSON)
                </label>
                <textarea
                  rows={5}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder='{"email":"qa@shopkori.demo","password":"ShopKori@123"}'
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#0F172A] p-3.5 font-mono text-xs text-slate-100 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Response Viewer */}
          <div className="overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0F172A] text-white shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3 text-xs">
              <span className="font-mono font-bold text-[#22D3EE]">
                Response
              </span>
              {status !== null && (
                <div className="flex items-center gap-3 font-mono">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      status >= 200 && status < 300
                        ? "bg-[#10B981]/20 text-[#34D399]"
                        : status >= 400
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    HTTP {status}
                  </span>
                  <span className="text-slate-400">{responseTime} ms</span>
                </div>
              )}
            </div>
            <pre className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
              {responseJson ||
                "// Click Send or pick a preset above to inspect the response."}
            </pre>
          </div>
        </div>

        {/* RIGHT: 6-Step API Challenge Checklist (4 cols) */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
                <Play className="h-4 w-4 text-[#0284C7]" />
                6-Step API Checklist
              </h2>
              <button
                type="button"
                onClick={resetChallenges}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 text-[11px] font-semibold text-[#334155]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="space-y-2.5">
              {API_CHALLENGES.map((ch) => {
                const done = completedIds.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    className={`rounded-xl border p-3 text-xs ${
                      done
                        ? "border-[#86EFAC] bg-[#DCFCE7]/50"
                        : "border-[#E2E8F0] bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                      ) : (
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      )}
                      <div>
                        <p
                          className={`font-bold ${
                            done ? "text-[#15803D]" : "text-[#0F172A]"
                          }`}
                        >
                          {ch.title}
                        </p>
                        <p className="mt-1 text-[11px] text-[#64748B]">
                          {ch.hint}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

