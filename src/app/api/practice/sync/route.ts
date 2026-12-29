import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const LAB_FILE = path.join(process.cwd(), "data", "lab-progress.json");

export interface LabProgressRecord {
  session_id: string;
  user_id: string | null;
  email: string | null;
  full_name: string | null;
  overall_percent: number;
  completed_challenges: number;
  shopkori_done: number;
  drills_done: number;
  api_done: number;
  sql_done: number;
  python_done: number;
  github_verified: boolean;
  is_online?: boolean;
  last_active_at: string;
}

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

async function readLocalLab(): Promise<LabProgressRecord[]> {
  try {
    const raw = await fs.readFile(LAB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LabProgressRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalLab(rows: LabProgressRecord[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(LAB_FILE), { recursive: true });
    await fs.writeFile(LAB_FILE, JSON.stringify(rows, null, 2), "utf-8");
  } catch {
    // ignore on read-only FS
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`lab-sync:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  let body: {
    sessionId?: string;
    userId?: string | null;
    email?: string | null;
    fullName?: string | null;
    summary?: {
      shopkoriDone?: number;
      drillsDone?: number;
      apiDone?: number;
      sqlDone?: number;
      pythonDone?: number;
      githubVerified?: boolean;
      overallPercent?: number;
    };
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const rawSession = String(body.sessionId || "").trim().slice(0, 64);
  if (!rawSession) {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const s = body.summary || {};
  const shopkoriDone = Math.max(0, Math.min(8, Number(s.shopkoriDone || 0)));
  const drillsDone = Math.max(0, Math.min(14, Number(s.drillsDone || 0)));
  const apiDone = Math.max(0, Math.min(6, Number(s.apiDone || 0)));
  const sqlDone = Math.max(0, Math.min(6, Number(s.sqlDone || 0)));
  const pythonDone = Math.max(0, Math.min(5, Number(s.pythonDone || 0)));
  const overallPercent = Math.max(0, Math.min(100, Number(s.overallPercent || 0)));
  const completedChallenges =
    shopkoriDone + drillsDone + apiDone + sqlDone + pythonDone;

  const cleanEmail = body.email ? String(body.email).trim().toLowerCase() : null;
  const sessionKey = body.userId ? `user:${String(body.userId).trim()}` : rawSession;

  const record: LabProgressRecord = {
    session_id: sessionKey,
    user_id: body.userId ? String(body.userId).trim() : null,
    email: cleanEmail,
    full_name: body.fullName ? String(body.fullName).trim().slice(0, 80) : null,
    overall_percent: overallPercent,
    completed_challenges: completedChallenges,
    shopkori_done: shopkoriDone,
    drills_done: drillsDone,
    api_done: apiDone,
    sql_done: sqlDone,
    python_done: pythonDone,
    github_verified: Boolean(s.githubVerified),
    is_online: true,
    last_active_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase
      .from("lab_progress")
      .upsert(record, { onConflict: "session_id" });
    if (!error) {
      return NextResponse.json({ ok: true });
    }
  }

  const local = await readLocalLab();
  const idx = local.findIndex((r) => r.session_id === record.session_id);
  if (idx >= 0) {
    local[idx] = record;
  } else {
    local.unshift(record);
  }
  await writeLocalLab(local.slice(0, 500));
  return NextResponse.json({ ok: true });
}

