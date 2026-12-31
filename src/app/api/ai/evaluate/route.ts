import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getClientIp } from "@/lib/rate-limit";
import { findOrderForTracking } from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

const QUOTA_EXCEEDED_MSG =
  "আজকের ফ্রি AI কোটা শেষ হয়ে গেছে। আগামীকাল আবার ফ্রি চেক করতে পারবেন (বাকি Practice Lab ও Drills এখনই ব্যবহার করতে পারবেন)!";

const AI_COOKIE = "btr_ai_daily";

// In-memory daily counters keyed by UTC YYYY-MM-DD
let currentDayKey = new Date().toISOString().slice(0, 10);
let globalDailyCount = 0;
const ipDailyCounts = new Map<string, number>();

function syncDayWindow(): string {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDayKey) {
    currentDayKey = today;
    globalDailyCount = 0;
    ipDailyCounts.clear();
  }
  return today;
}

function getGlobalCap(): number {
  const parsed = Number(process.env.DAILY_AI_MAX_REQUESTS || 200);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 200;
}

function readCookieUsage(raw: string | undefined, today: string): number {
  if (!raw) return 0;
  const [datePart, countPart] = raw.split(":");
  if (datePart !== today) return 0;
  const n = Number(countPart);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

async function resolveQuotaTier(
  buyerEmail?: string,
  buyerRef?: string
): Promise<{ isVerifiedBuyer: boolean; limit: number }> {
  const cleanEmail = (buyerEmail ?? "").trim().toLowerCase();
  const cleanRef = (buyerRef ?? "").trim().replace(/^#/, "");
  if (cleanEmail && cleanRef && isValidEmail(cleanEmail)) {
    const order = await findOrderForTracking(cleanEmail, cleanRef);
    if (order && order.status === "verified") {
      return { isVerifiedBuyer: true, limit: 10 };
    }
  }
  return { isVerifiedBuyer: false, limit: 2 };
}

async function callGemini(
  systemPrompt: string,
  userPrompt: string
): Promise<{ ok: boolean; status: number; text?: string; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, status: 503, error: "GEMINI_API_KEY not configured" };
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 450,
          temperature: 0.4,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return { ok: false, status: res.status, error: errText };
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim() || "";

  if (!text) {
    return { ok: false, status: 502, error: "Empty response from Gemini." };
  }
  return { ok: true, status: 200, text };
}

async function callGroq(
  systemPrompt: string,
  userPrompt: string
): Promise<{ ok: boolean; status: number; text?: string; error?: string }> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, status: 503, error: "GROQ_API_KEY not configured" };
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      max_tokens: 450,
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return { ok: false, status: res.status, error: errText };
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim() || "";
  if (!text) {
    return { ok: false, status: 502, error: "Empty response from Groq." };
  }
  return { ok: true, status: 200, text };
}

export async function GET(request: Request) {
  const today = syncDayWindow();
  const ip = getClientIp(request);
  const { searchParams } = new URL(request.url);
  const buyerEmail = searchParams.get("email") || "";
  const buyerRef = searchParams.get("ref") || "";

  const tier = await resolveQuotaTier(buyerEmail, buyerRef);
  const cookieStore = await cookies();
  const cookieUsed = readCookieUsage(cookieStore.get(AI_COOKIE)?.value, today);
  const ipUsed = ipDailyCounts.get(ip) ?? 0;
  const used = Math.max(cookieUsed, ipUsed);

  return NextResponse.json({
    used,
    limit: tier.limit,
    remaining: Math.max(0, tier.limit - used),
    isVerifiedBuyer: tier.isVerifiedBuyer,
    globalRemaining: Math.max(0, getGlobalCap() - globalDailyCount),
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY?.trim() || process.env.GROQ_API_KEY?.trim()
    ),
  });
}

export async function POST(request: Request) {
  const today = syncDayWindow();
  const ip = getClientIp(request);
  const globalCap = getGlobalCap();

  if (globalDailyCount >= globalCap) {
    return NextResponse.json({ error: QUOTA_EXCEEDED_MSG }, { status: 429 });
  }

  try {
    const body = (await request.json()) as {
      mode?: "grader" | "tutor";
      input?: string;
      buyerEmail?: string;
      buyerRef?: string;
    };

    const mode = body.mode === "tutor" ? "tutor" : "grader";
    const input = (body.input ?? "").trim();

    if (!input || input.length < 6) {
      return NextResponse.json(
        { error: "Please enter at least 6 characters for AI evaluation." },
        { status: 400 }
      );
    }
    if (input.length > 2500) {
      return NextResponse.json(
        { error: "Input is too long (max 2500 characters)." },
        { status: 400 }
      );
    }

    const tier = await resolveQuotaTier(body.buyerEmail, body.buyerRef);
    const cookieStore = await cookies();
    const cookieUsed = readCookieUsage(
      cookieStore.get(AI_COOKIE)?.value,
      today
    );
    const ipUsed = ipDailyCounts.get(ip) ?? 0;
    const userUsed = Math.max(cookieUsed, ipUsed);

    if (userUsed >= tier.limit) {
      return NextResponse.json(
        {
          error: QUOTA_EXCEEDED_MSG,
          used: userUsed,
          limit: tier.limit,
          remaining: 0,
        },
        { status: 429 }
      );
    }

    const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
    const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());
    if (!hasGemini && !hasGroq) {
      return NextResponse.json(
        {
          error:
            "AI Mentor API key is not configured yet. Add GEMINI_API_KEY (or GROQ_API_KEY) in .env.local — meanwhile ShopKori Sandbox and Instant Drills work 100% free!",
        },
        { status: 503 }
      );
    }

    const systemPrompt =
      mode === "grader"
        ? `You are an SQA Lead grading a student's Bug Report or Test Cases for the ShopKori e-commerce demo (REQ-01 Login lockout 3 fails, REQ-04 Cart qty 1-10, REQ-05 Coupon SAVE10 10% max 200 BDT on 1000+, REQ-06 Delivery 60/120/Free 2000+).
Grade strictly 0-10 using this rubric: Title clarity, Steps to reproduce, Expected vs Actual, Severity/Priority, Negative/Boundary coverage.
Respond concisely:
1. **Score: X/10**
2. **Strengths** (1-2 bullets)
3. **3 Actionable Improvements** (numbered 1-3).
Reply in the student's language (Bangla or English) with clear English SQA terms.`
        : `You are the Bug to Release Book 01 SQA Tutor. Answer concisely in clear Bangla with English technical terms (e.g., BVA, EP, Chrome DevTools, STLC, HTTP 400/401/403/422) using ShopKori e-commerce examples where helpful.`;

    let aiResult = hasGemini
      ? await callGemini(systemPrompt, input)
      : { ok: false, status: 503, error: "No Gemini key" };

    if (!aiResult.ok && (aiResult.status === 429 || !hasGemini) && hasGroq) {
      aiResult = await callGroq(systemPrompt, input);
    }

    if (!aiResult.ok) {
      if (aiResult.status === 429) {
        return NextResponse.json(
          { error: QUOTA_EXCEEDED_MSG },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: "AI service is temporarily busy. Please try again shortly." },
        { status: 502 }
      );
    }

    const nextUserUsed = userUsed + 1;
    ipDailyCounts.set(ip, nextUserUsed);
    globalDailyCount += 1;

    const response = NextResponse.json({
      feedback: aiResult.text,
      used: nextUserUsed,
      limit: tier.limit,
      remaining: Math.max(0, tier.limit - nextUserUsed),
      isVerifiedBuyer: tier.isVerifiedBuyer,
    });

    response.cookies.set(AI_COOKIE, `${today}:${nextUserUsed}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI evaluation failed." },
      { status: 500 }
    );
  }
}

