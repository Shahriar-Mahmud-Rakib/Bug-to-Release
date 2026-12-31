import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findOrderForTracking, listOrders } from "@/lib/storage";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { isValidEmail } from "@/lib/validation";

const QUOTA_EXCEEDED_MSG =
  "আজকের ফ্রি AI কোটা শেষ হয়ে গেছে। আগামীকাল আবার ফ্রি চেক করতে পারবেন (বাকি Practice Lab ও Drills এখনই ব্যবহার করতে পারবেন) অথবা নিজের ফ্রি API Key দিয়ে Unlimited মোড চালু করুন!";

const AI_COOKIE = "btr_ai_mentor_daily";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface StoredChatMessage extends ChatTurn {
  id?: string;
  session_id: string;
  mode: "grader" | "tutor";
  created_at?: string;
}

// In-memory fallback counters (used only if Supabase ai_chat_messages table is unavailable)
let currentDayKey = new Date().toISOString().slice(0, 10);
let globalDailyCount = 0;
const emailDailyFallback = new Map<string, number>();

function syncDayWindow(): string {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDayKey) {
    currentDayKey = today;
    globalDailyCount = 0;
    emailDailyFallback.clear();
  }
  return today;
}

function getGlobalCap(): number {
  const parsed = Number(process.env.DAILY_AI_MAX_REQUESTS || 200);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 200;
}

function readCookieUsage(
  raw: string | undefined,
  today: string,
  email: string
): number {
  if (!raw) return 0;
  const parts = raw.split("|");
  if (parts.length !== 3) return 0;
  const [datePart, cookieEmail, countPart] = parts;
  if (datePart !== today || cookieEmail !== email) return 0;
  const n = Number(countPart);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function parseKeyPool(multiEnv?: string, singleEnv?: string): string[] {
  const combined = [multiEnv ?? "", singleEnv ?? ""].join(",");
  const seen = new Set<string>();
  const keys: string[] = [];
  for (const part of combined.split(/[\n,]+/)) {
    const k = part.trim();
    if (k && !seen.has(k)) {
      seen.add(k);
      keys.push(k);
    }
  }
  return keys;
}

async function resolveBuyerTier(
  email: string,
  orderRef?: string
): Promise<{ isVerifiedBuyer: boolean; limit: number }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanRef = (orderRef ?? "").trim().replace(/^#/, "");

  // 1. Check explicit Order ID / TrxID match if provided
  if (cleanRef) {
    try {
      const order = await findOrderForTracking(cleanEmail, cleanRef);
      if (order && order.status === "verified") {
        return { isVerifiedBuyer: true, limit: 20 };
      }
    } catch {
      // continue to email-based check
    }
  }

  // 2. Auto-detect verified Book 01 buyer by email
  try {
    const orders = await listOrders();
    const hasVerifiedOrder = orders.some(
      (o) =>
        o.status === "verified" &&
        o.email.trim().toLowerCase() === cleanEmail
    );
    if (hasVerifiedOrder) {
      return { isVerifiedBuyer: true, limit: 20 };
    }
  } catch {
    // continue
  }

  // 3. Check user_learning_progress.is_pro_unlocked in Supabase
  try {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data } = await supabase
        .from("user_learning_progress")
        .select("is_pro_unlocked")
        .eq("email", cleanEmail)
        .maybeSingle();
      if (data?.is_pro_unlocked) {
        return { isVerifiedBuyer: true, limit: 20 };
      }
    }
  } catch {
    // continue
  }

  return { isVerifiedBuyer: false, limit: 5 };
}

async function getDbDailyCount(
  email: string,
  today: string
): Promise<number | null> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return null;

    const startOfDayIso = `${today}T00:00:00.000Z`;
    const { count, error } = await supabase
      .from("ai_chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("user_email", email)
      .eq("role", "user")
      .gte("created_at", startOfDayIso);

    if (error) return null;
    return typeof count === "number" ? count : 0;
  } catch {
    return null;
  }
}

async function loadSessionMessages(
  email: string,
  sessionId?: string
): Promise<{ sessionId: string; messages: StoredChatMessage[] }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { sessionId: sessionId || "default", messages: [] };
  }

  try {
    let targetSessionId = (sessionId ?? "").trim();

    if (!targetSessionId) {
      // Find user's most recent session
      const { data: latestRow } = await supabase
        .from("ai_chat_messages")
        .select("session_id")
        .eq("user_email", email)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      targetSessionId = latestRow?.session_id || "default";
    }

    const { data, error } = await supabase
      .from("ai_chat_messages")
      .select("id, session_id, role, mode, content, created_at")
      .eq("user_email", email)
      .eq("session_id", targetSessionId)
      .order("created_at", { ascending: true })
      .limit(40);

    if (error || !data) {
      return { sessionId: targetSessionId, messages: [] };
    }

    return {
      sessionId: targetSessionId,
      messages: data as StoredChatMessage[],
    };
  } catch {
    return { sessionId: sessionId || "default", messages: [] };
  }
}

async function saveChatTurn(
  email: string,
  sessionId: string,
  mode: "grader" | "tutor",
  userContent: string,
  assistantContent: string
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return;

    await supabase.from("ai_chat_messages").insert([
      {
        session_id: sessionId,
        user_email: email,
        role: "user",
        mode,
        content: userContent,
      },
      {
        session_id: sessionId,
        user_email: email,
        role: "assistant",
        mode,
        content: assistantContent,
      },
    ]);
  } catch {
    // Non-blocking: chat works even if migration hasn't been run yet
  }
}

async function callGeminiModel(
  apiKey: string,
  model: string,
  systemPrompt: string,
  turns: ChatTurn[]
): Promise<{ ok: boolean; status: number; text?: string; error?: string }> {
  const contents = turns.map((t) => ({
    role: t.role === "assistant" ? "model" : "user",
    parts: [{ text: t.content }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          maxOutputTokens: 700,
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

const GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
];
const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

async function callGroqModel(
  apiKey: string,
  model: string,
  systemPrompt: string,
  turns: ChatTurn[]
): Promise<{ ok: boolean; status: number; text?: string; error?: string }> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: 700,
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        ...turns.map((t) => ({ role: t.role, content: t.content })),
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

async function generateWithPool(
  systemPrompt: string,
  turns: ChatTurn[],
  byokKey?: string
): Promise<{ ok: boolean; status: number; text?: string; provider?: string; error?: string }> {
  // 1. User-provided BYOK key (never persisted)
  if (byokKey && byokKey.trim()) {
    const cleanKey = byokKey.trim();
    if (cleanKey.startsWith("gsk_")) {
      for (const model of GROQ_MODELS) {
        const groqRes = await callGroqModel(cleanKey, model, systemPrompt, turns);
        if (groqRes.ok) return { ...groqRes, provider: `BYOK ${model}` };
      }
      return {
        ok: false,
        status: 429,
        error: "Your personal Groq API key hit rate limit or is invalid.",
      };
    }
    for (const model of GEMINI_MODELS) {
      const res = await callGeminiModel(cleanKey, model, systemPrompt, turns);
      if (res.ok) return { ...res, provider: `BYOK ${model}` };
      if (res.status !== 429 && res.status !== 503 && res.status !== 404) {
        return { ...res, provider: "BYOK Gemini" };
      }
    }
    return {
      ok: false,
      status: 429,
      error: "Your personal API key hit rate limit or is invalid.",
    };
  }

  // 2. Server Multi-Key Auto-Rotation Pool
  const geminiKeys = parseKeyPool(
    process.env.GEMINI_API_KEYS,
    process.env.GEMINI_API_KEY
  );
  const groqKeys = parseKeyPool(
    process.env.GROQ_API_KEYS,
    process.env.GROQ_API_KEY
  );

  if (geminiKeys.length === 0 && groqKeys.length === 0) {
    return {
      ok: false,
      status: 503,
      error: "No AI API keys configured on server.",
    };
  }

  let lastStatus = 502;
  let sawRateLimit = false;

  // Rotate Gemini keys & models
  for (const key of geminiKeys) {
    for (const model of GEMINI_MODELS) {
      const res = await callGeminiModel(key, model, systemPrompt, turns);
      if (res.ok) {
        return { ...res, provider: model };
      }
      lastStatus = res.status;
      if (res.status === 429) sawRateLimit = true;
      // Rotate on 429, 503, 404, 500, or invalid key
    }
  }

  // Fallback & rotate across Groq keys & models
  for (const key of groqKeys) {
    for (const model of GROQ_MODELS) {
      const res = await callGroqModel(key, model, systemPrompt, turns);
      if (res.ok) {
        return { ...res, provider: model };
      }
      lastStatus = res.status;
      if (res.status === 429) sawRateLimit = true;
    }
  }

  return {
    ok: false,
    status: sawRateLimit ? 429 : lastStatus,
    error: "All AI pool keys exhausted or temporarily busy.",
  };
}

export async function GET(request: Request) {
  const today = syncDayWindow();
  const { searchParams } = new URL(request.url);
  const rawEmail = (searchParams.get("email") || "").trim().toLowerCase();
  const orderRef = (searchParams.get("ref") || "").trim();
  const requestedSessionId = (searchParams.get("sessionId") || "").trim();

  if (!rawEmail || !isValidEmail(rawEmail)) {
    return NextResponse.json({
      authenticated: false,
      used: 0,
      limit: 5,
      remaining: 5,
      isVerifiedBuyer: false,
      sessionId: requestedSessionId || "default",
      messages: [],
    });
  }

  const tier = await resolveBuyerTier(rawEmail, orderRef);
  const dbUsed = await getDbDailyCount(rawEmail, today);
  const cookieStore = await cookies();
  const cookieUsed = readCookieUsage(
    cookieStore.get(AI_COOKIE)?.value,
    today,
    rawEmail
  );
  const fallbackUsed = emailDailyFallback.get(rawEmail) ?? 0;
  const used = dbUsed !== null ? dbUsed : Math.max(cookieUsed, fallbackUsed);

  const sessionData = await loadSessionMessages(
    rawEmail,
    requestedSessionId || undefined
  );

  return NextResponse.json({
    authenticated: true,
    email: rawEmail,
    used,
    limit: tier.limit,
    remaining: Math.max(0, tier.limit - used),
    isVerifiedBuyer: tier.isVerifiedBuyer,
    sessionId: sessionData.sessionId,
    messages: sessionData.messages,
  });
}

export async function POST(request: Request) {
  const today = syncDayWindow();
  const byokKey = request.headers.get("x-user-ai-key")?.trim() || "";
  const isByok = Boolean(byokKey);

  try {
    const body = (await request.json()) as {
      email?: string;
      ref?: string;
      mode?: "grader" | "tutor";
      message?: string;
      sessionId?: string;
      history?: ChatTurn[];
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const orderRef = (body.ref ?? "").trim();
    const mode = body.mode === "grader" ? "grader" : "tutor";
    const message = (body.message ?? "").trim();
    const sessionId = (body.sessionId ?? "").trim() || `chat-${Date.now()}`;

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address to start chatting." },
        { status: 400 }
      );
    }

    if (!message || message.length < 3) {
      return NextResponse.json(
        { error: "Please enter at least 3 characters." },
        { status: 400 }
      );
    }

    if (message.length > 3000) {
      return NextResponse.json(
        { error: "Message is too long (max 3000 characters)." },
        { status: 400 }
      );
    }

    const tier = await resolveBuyerTier(email, orderRef);
    const dbUsed = await getDbDailyCount(email, today);
    const cookieStore = await cookies();
    const cookieUsed = readCookieUsage(
      cookieStore.get(AI_COOKIE)?.value,
      today,
      email
    );
    const fallbackUsed = emailDailyFallback.get(email) ?? 0;
    const userUsed = dbUsed !== null ? dbUsed : Math.max(cookieUsed, fallbackUsed);

    if (!isByok) {
      const globalCap = getGlobalCap();
      if (globalDailyCount >= globalCap || userUsed >= tier.limit) {
        return NextResponse.json(
          {
            error: QUOTA_EXCEEDED_MSG,
            used: userUsed,
            limit: tier.limit,
            remaining: 0,
            isVerifiedBuyer: tier.isVerifiedBuyer,
          },
          { status: 429 }
        );
      }
    }

    // Build multi-turn context from DB (falling back to client history)
    const sessionData = await loadSessionMessages(email, sessionId);
    const priorTurns: ChatTurn[] =
      sessionData.messages.length > 0
        ? sessionData.messages.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          }))
        : Array.isArray(body.history)
        ? body.history
            .slice(-10)
            .filter(
              (h) =>
                (h.role === "user" || h.role === "assistant") &&
                typeof h.content === "string" &&
                h.content.trim().length > 0
            )
        : [];

    const turns: ChatTurn[] = [
      ...priorTurns,
      { role: "user", content: message },
    ];

    const systemPrompt =
      mode === "grader"
        ? `You are an SQA Lead & Mentor for "Bug to Release" (Book 01: The First Bug & ShopKori e-commerce demo: REQ-01 Login lockout after 3 failed attempts, REQ-04 Cart qty 1-10, REQ-05 Coupon SAVE10 10% max 200 BDT on 1000+, REQ-06 Delivery 60 BDT Dhaka / 120 BDT Outside / Free on 2000+).
When the user submits a Bug Report or Test Cases, grade it 0-10 using this rubric: Title clarity, Steps to reproduce, Expected vs Actual, Severity/Priority, Negative/Boundary coverage. Format with:
1. **Score: X/10**
2. **Strengths** (1-2 bullets)
3. **3 Actionable Improvements** (numbered 1-3).
For follow-up questions in the conversation (like generating negative test cases, boundary cases, or rewriting), answer directly and concisely in the user's language (Bangla or English) with clear English SQA terms.`
        : `You are the "Bug to Release" Book 01 SQA Mentor & Tutor. Answer concisely and practically in clear Bangla with English technical terms (e.g., BVA, EP, Decision Table, Chrome DevTools, STLC, HTTP 400/401/403/422, SQL JOIN, Playwright) using ShopKori e-commerce examples where helpful. Remember earlier turns in this conversation for follow-up questions.`;

    const aiResult = await generateWithPool(systemPrompt, turns, byokKey);

    if (!aiResult.ok || !aiResult.text) {
      if (aiResult.status === 429) {
        return NextResponse.json(
          { error: isByok ? aiResult.error : QUOTA_EXCEEDED_MSG },
          { status: 429 }
        );
      }
      return NextResponse.json(
        {
          error:
            aiResult.error ||
            "AI service is temporarily busy. Please try again in a moment.",
        },
        { status: aiResult.status === 503 ? 503 : 502 }
      );
    }

    // Persist turn to Supabase (non-blocking)
    await saveChatTurn(email, sessionId, mode, message, aiResult.text);

    const nextUsed = isByok ? userUsed : userUsed + 1;
    if (!isByok) {
      emailDailyFallback.set(email, nextUsed);
      globalDailyCount += 1;
    }

    const response = NextResponse.json({
      reply: aiResult.text,
      sessionId,
      provider: aiResult.provider,
      isByok,
      used: nextUsed,
      limit: tier.limit,
      remaining: isByok ? 999 : Math.max(0, tier.limit - nextUsed),
      isVerifiedBuyer: tier.isVerifiedBuyer,
    });

    if (!isByok) {
      response.cookies.set(AI_COOKIE, `${today}|${email}|${nextUsed}`, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
    }

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI Mentor request failed." },
      { status: 500 }
    );
  }
}

