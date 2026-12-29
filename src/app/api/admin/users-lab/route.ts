import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { UserLearningProgress } from "@/lib/learn-storage";
import type { LabProgressRecord } from "@/app/api/practice/sync/route";
import { listOrders } from "@/lib/storage";

export type PlatformUserSegment = "free_lab" | "free_track" | "paid_track";

export interface PlatformUserRow {
  id: string;
  userId: string | null;
  sessionId: string | null;
  name: string;
  email: string | null;
  segment: PlatformUserSegment;
  unlockedDay: number;
  completedDaysCount: number;
  xp: number;
  streak: number;
  labPercent: number;
  labChallengesDone: number;
  isProUnlocked: boolean;
  isOnline: boolean;
  readyToStart?: boolean;
  lastActiveAt: string;
}

const TEN_MINUTES_MS = 10 * 60 * 1000;

function computeIsOnline(
  explicitFlag: boolean | undefined,
  lastActiveAt: string
): boolean {
  const ts = new Date(lastActiveAt).getTime();
  if (Number.isNaN(ts)) return false;
  const isRecent = Date.now() - ts <= TEN_MINUTES_MS;
  if (explicitFlag === false) return false;
  return isRecent;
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

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();

  let progressRows: UserLearningProgress[] = [];
  let labRows: LabProgressRecord[] = [];
  const authNameByUserId = new Map<string, string>();

  const orders = await listOrders();
  const verifiedOrdersByEmail = new Map<
    string,
    { name: string; created_at: string; order_code?: string }
  >();
  for (const o of orders) {
    if (o.status !== "verified") continue;
    const email = o.email.trim().toLowerCase();
    if (!email) continue;
    if (!verifiedOrdersByEmail.has(email)) {
      verifiedOrdersByEmail.set(email, {
        name: o.name,
        created_at: o.created_at,
        order_code: o.order_code,
      });
    }
  }

  if (supabase) {
    const [progRes, labRes, authRes] = await Promise.all([
      supabase
        .from("user_learning_progress")
        .select("*")
        .order("updated_at", { ascending: false }),
      supabase
        .from("lab_progress")
        .select("*")
        .order("last_active_at", { ascending: false }),
      supabase.auth.admin.listUsers({ perPage: 200 }).catch(() => ({
        data: null,
        error: new Error("skip"),
      })),
    ]);

    if (!progRes.error && progRes.data) {
      progressRows = progRes.data as UserLearningProgress[];
    } else {
      progressRows = await readJsonArray<UserLearningProgress>(
        path.join(process.cwd(), "data", "learning-progress.json")
      );
    }

    if (!labRes.error && labRes.data) {
      labRows = labRes.data as LabProgressRecord[];
    } else {
      labRows = await readJsonArray<LabProgressRecord>(
        path.join(process.cwd(), "data", "lab-progress.json")
      );
    }

    if (!authRes.error && authRes.data?.users) {
      for (const u of authRes.data.users) {
        const metaName =
          (u.user_metadata?.full_name as string | undefined)?.trim() ||
          (u.user_metadata?.name as string | undefined)?.trim() ||
          null;
        if (metaName) authNameByUserId.set(u.id, metaName);
      }
    }
  } else {
    progressRows = await readJsonArray<UserLearningProgress>(
      path.join(process.cwd(), "data", "learning-progress.json")
    );
    labRows = await readJsonArray<LabProgressRecord>(
      path.join(process.cwd(), "data", "lab-progress.json")
    );
  }

  const labByUserId = new Map<string, LabProgressRecord>();
  const labByEmail = new Map<string, LabProgressRecord>();
  const guestLabRows: LabProgressRecord[] = [];

  for (const lab of labRows) {
    if (lab.user_id) {
      labByUserId.set(lab.user_id, lab);
    } else if (lab.email) {
      labByEmail.set(lab.email.trim().toLowerCase(), lab);
    } else {
      guestLabRows.push(lab);
    }
  }

  const rows: PlatformUserRow[] = [];
  const seenEmails = new Set<string>();

  // Priority 1 & 2: Registered 30-Day Track learners (Paid if is_pro_unlocked OR verified order)
  for (const p of progressRows) {
    const email = (p.email || "").trim().toLowerCase() || null;
    if (email) seenEmails.add(email);

    const matchedLab =
      labByUserId.get(p.user_id) ||
      (email ? labByEmail.get(email) : undefined);
    const verifiedOrder = email ? verifiedOrdersByEmail.get(email) : undefined;

    const isPaid = Boolean(p.is_pro_unlocked) || Boolean(verifiedOrder);

    if (isPaid && !p.is_pro_unlocked && supabase) {
      void supabase
        .from("user_learning_progress")
        .update({
          is_pro_unlocked: true,
          pro_order_code: verifiedOrder?.order_code ?? p.pro_order_code ?? null,
          unlocked_day: Math.max(p.unlocked_day || 1, 6),
        })
        .eq("user_id", p.user_id);
    }

    const displayName =
      authNameByUserId.get(p.user_id) ||
      verifiedOrder?.name ||
      matchedLab?.full_name ||
      (email ? email.split("@")[0] : `Learner ${p.user_id.slice(0, 6)}`);

    const progressWithPresence = p as UserLearningProgress & {
      is_online?: boolean;
      last_active_at?: string;
    };
    const trackLastActive = progressWithPresence.last_active_at || p.updated_at;
    const lastActiveAt =
      matchedLab &&
      new Date(matchedLab.last_active_at).getTime() >
        new Date(trackLastActive).getTime()
        ? matchedLab.last_active_at
        : trackLastActive;

    const onlineFlag =
      progressWithPresence.is_online !== undefined
        ? progressWithPresence.is_online
        : matchedLab?.is_online;

    rows.push({
      id: p.user_id,
      userId: p.user_id,
      sessionId: matchedLab?.session_id ?? null,
      name: displayName,
      email,
      segment: isPaid ? "paid_track" : "free_track",
      unlockedDay: isPaid
        ? Math.max(p.unlocked_day || 1, 6)
        : p.unlocked_day || 1,
      completedDaysCount: Array.isArray(p.completed_days)
        ? p.completed_days.length
        : 0,
      xp: p.total_xp || 0,
      streak: p.streak_count || 0,
      labPercent: matchedLab?.overall_percent ?? 0,
      labChallengesDone: matchedLab?.completed_challenges ?? 0,
      isProUnlocked: isPaid,
      isOnline: computeIsOnline(onlineFlag, lastActiveAt),
      readyToStart: false,
      lastActiveAt,
    });
  }

  // Verified book buyers who haven't signed into /practice?tab=track yet -> Priority 1 (Paid)
  for (const [email, orderInfo] of verifiedOrdersByEmail.entries()) {
    if (seenEmails.has(email)) continue;
    seenEmails.add(email);

    const matchedLab = labByEmail.get(email);
    const buyerLastActive = matchedLab?.last_active_at || orderInfo.created_at;
    rows.push({
      id: `buyer:${email}`,
      userId: null,
      sessionId: matchedLab?.session_id ?? null,
      name: orderInfo.name || matchedLab?.full_name || email.split("@")[0],
      email,
      segment: "paid_track",
      unlockedDay: 6,
      completedDaysCount: 0,
      xp: 0,
      streak: 0,
      labPercent: matchedLab?.overall_percent ?? 0,
      labChallengesDone: matchedLab?.completed_challenges ?? 0,
      isProUnlocked: true,
      isOnline: matchedLab
        ? computeIsOnline(matchedLab.is_online, buyerLastActive)
        : false,
      readyToStart: true,
      lastActiveAt: buyerLastActive,
    });
  }

  // Priority 3: Free Practice Lab Only (email-saved or anonymous guest lab sessions not in 30-Day Track)
  for (const [email, lab] of labByEmail.entries()) {
    if (seenEmails.has(email)) continue;
    seenEmails.add(email);
    rows.push({
      id: lab.session_id,
      userId: null,
      sessionId: lab.session_id,
      name: lab.full_name || email.split("@")[0],
      email,
      segment: "free_lab",
      unlockedDay: 0,
      completedDaysCount: 0,
      xp: 0,
      streak: 0,
      labPercent: lab.overall_percent || 0,
      labChallengesDone: lab.completed_challenges || 0,
      isProUnlocked: false,
      isOnline: computeIsOnline(lab.is_online, lab.last_active_at),
      readyToStart: false,
      lastActiveAt: lab.last_active_at,
    });
  }

  for (const gl of guestLabRows) {
    rows.push({
      id: gl.session_id,
      userId: null,
      sessionId: gl.session_id,
      name: gl.full_name || `Guest (${gl.session_id})`,
      email: gl.email,
      segment: "free_lab",
      unlockedDay: 0,
      completedDaysCount: 0,
      xp: 0,
      streak: 0,
      labPercent: gl.overall_percent || 0,
      labChallengesDone: gl.completed_challenges || 0,
      isProUnlocked: false,
      isOnline: computeIsOnline(gl.is_online, gl.last_active_at),
      readyToStart: false,
      lastActiveAt: gl.last_active_at,
    });
  }

  rows.sort(
    (a, b) =>
      new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
  );

  // Strictly mutually exclusive counts (sum === totalPlatformUsers)
  const freeLabUsers = rows.filter((r) => r.segment === "free_lab").length;
  const freeTrackUsers = rows.filter((r) => r.segment === "free_track").length;
  const paidTrackUsers = rows.filter((r) => r.segment === "paid_track").length;
  const onlineNow = rows.filter((r) => r.isOnline).length;

  const kpis = {
    totalPlatformUsers: freeLabUsers + freeTrackUsers + paidTrackUsers,
    freeLabUsers,
    freeTrackUsers,
    paidTrackUsers,
    onlineNow,
  };

  return NextResponse.json({ kpis, users: rows });
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { userId?: string; isProUnlocked?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const userId = String(body.userId || "").trim();
  const isProUnlocked = Boolean(body.isProUnlocked);
  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data: existing } = await supabase
      .from("user_learning_progress")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) {
      const nextUnlockedDay = isProUnlocked
        ? Math.max(Number(existing.unlocked_day || 1), 6)
        : Math.min(Number(existing.unlocked_day || 1), 5);

      const { error } = await supabase
        .from("user_learning_progress")
        .update({
          is_pro_unlocked: isProUnlocked,
          unlocked_day: nextUnlockedDay,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true, isProUnlocked });
    }

    const { data: userLookup } = await supabase.auth.admin.getUserById(userId);
    const email = userLookup?.user?.email?.trim().toLowerCase() || "";
    const { error: insertErr } = await supabase
      .from("user_learning_progress")
      .upsert(
        {
          user_id: userId,
          email,
          unlocked_day: isProUnlocked ? 6 : 1,
          completed_days: [],
          streak_count: 0,
          total_xp: 0,
          is_pro_unlocked: isProUnlocked,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, isProUnlocked });
  }

  const filePath = path.join(process.cwd(), "data", "learning-progress.json");
  const local = await readJsonArray<UserLearningProgress>(filePath);
  const idx = local.findIndex((r) => r.user_id === userId);
  if (idx >= 0) {
    local[idx].is_pro_unlocked = isProUnlocked;
    local[idx].unlocked_day = isProUnlocked
      ? Math.max(local[idx].unlocked_day || 1, 6)
      : Math.min(local[idx].unlocked_day || 1, 5);
    local[idx].updated_at = new Date().toISOString();
    await fs.writeFile(filePath, JSON.stringify(local, null, 2), "utf-8");
  }
  return NextResponse.json({ ok: true, isProUnlocked });
}
