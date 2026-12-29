import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`presence:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  let body: {
    target?: "lab" | "track";
    sessionId?: string;
    userId?: string;
    isOnline?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ ok: true });

  const now = new Date().toISOString();
  const isOnline = Boolean(body.isOnline);

  if (body.target === "lab" && body.sessionId) {
    const sid = String(body.sessionId).trim().slice(0, 64);
    await supabase
      .from("lab_progress")
      .update({
        is_online: isOnline,
        ...(isOnline ? { last_active_at: now } : {}),
      })
      .eq("session_id", sid);
    return NextResponse.json({ ok: true });
  }

  if (body.target === "track" && body.userId) {
    const uid = String(body.userId).trim();
    await supabase
      .from("user_learning_progress")
      .update({
        is_online: isOnline,
        ...(isOnline ? { last_active_at: now, updated_at: now } : {}),
      })
      .eq("user_id", uid);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}

