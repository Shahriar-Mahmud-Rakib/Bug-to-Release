import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_LEARNING_DAYS, type LearningDay } from "@/lib/learn-seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DAYS_FILE = path.join(DATA_DIR, "learning-days.json");
const PROGRESS_FILE = path.join(DATA_DIR, "learning-progress.json");
const SUBMISSIONS_FILE = path.join(DATA_DIR, "learning-submissions.json");

export interface UserLearningProgress {
  user_id: string;
  email: string;
  unlocked_day: number;
  completed_days: number[];
  streak_count: number;
  total_xp: number;
  is_pro_unlocked: boolean;
  pro_order_code?: string | null;
  last_completed_date?: string | null;
  updated_at: string;
}

export interface DailyTaskSubmission {
  id: string;
  user_id: string;
  day_number: number;
  mcq_selected_index: number | null;
  mcq_correct: boolean;
  practical_answer: string;
  passed: boolean;
  score: number;
  feedback_bn_en: string;
  tip: string;
  created_at: string;
}

function getSupabaseAdmin(): SupabaseClient | null {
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

async function readLocal<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(fallback, null, 2), "utf-8");
    } catch {
      // Read-only FS fallback
    }
    return fallback;
  }
}

async function writeLocal<T>(filePath: string, data: T): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Ignore on read-only FS
  }
}

export async function getAuthenticatedLearner(
  request: Request
): Promise<{ id: string; email: string } | null> {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;

  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user || !data.user.email) return null;

  return {
    id: data.user.id,
    email: data.user.email.trim().toLowerCase(),
  };
}

export async function listLearningDaysAsync(): Promise<LearningDay[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("learning_days")
      .select("*")
      .order("day_number", { ascending: true });

    if (!error && data) {
      if (data.length < INITIAL_LEARNING_DAYS.length) {
        await supabase
          .from("learning_days")
          .upsert(INITIAL_LEARNING_DAYS, { onConflict: "day_number" });
        return INITIAL_LEARNING_DAYS;
      }
      return data as LearningDay[];
    }
  }

  const local = await readLocal<LearningDay[]>(DAYS_FILE, INITIAL_LEARNING_DAYS);
  if (local.length < INITIAL_LEARNING_DAYS.length) {
    await writeLocal(DAYS_FILE, INITIAL_LEARNING_DAYS);
    return INITIAL_LEARNING_DAYS;
  }
  return local;
}

export async function saveLearningDayAsync(
  day: LearningDay
): Promise<LearningDay> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("learning_days")
      .upsert(day, { onConflict: "day_number" })
      .select()
      .single();
    if (!error && data) return data as LearningDay;
  }

  const days = await readLocal<LearningDay[]>(DAYS_FILE, INITIAL_LEARNING_DAYS);
  const idx = days.findIndex((d) => d.day_number === day.day_number);
  if (idx >= 0) days[idx] = day;
  else days.push(day);
  days.sort((a, b) => a.day_number - b.day_number);
  await writeLocal(DAYS_FILE, days);
  return day;
}

export async function deleteLearningDayAsync(
  dayNumber: number
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase
      .from("learning_days")
      .delete()
      .eq("day_number", dayNumber);
    if (!error) return true;
  }

  const days = await readLocal<LearningDay[]>(DAYS_FILE, INITIAL_LEARNING_DAYS);
  const next = days.filter((d) => d.day_number !== dayNumber);
  await writeLocal(DAYS_FILE, next);
  return next.length !== days.length;
}

export async function getOrInitUserProgressAsync(
  userId: string,
  email: string
): Promise<UserLearningProgress> {
  const initial: UserLearningProgress = {
    user_id: userId,
    email: email.trim().toLowerCase(),
    unlocked_day: 1,
    completed_days: [],
    streak_count: 0,
    total_xp: 0,
    is_pro_unlocked: false,
    pro_order_code: null,
    last_completed_date: null,
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("user_learning_progress")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (!error && data) {
      return {
        ...(data as UserLearningProgress),
        completed_days: Array.isArray(
          (data as UserLearningProgress).completed_days
        )
          ? (data as UserLearningProgress).completed_days
          : [],
      };
    }

    if (!error && !data) {
      const { data: inserted, error: insErr } = await supabase
        .from("user_learning_progress")
        .insert(initial)
        .select()
        .single();
      if (!insErr && inserted) {
        return inserted as UserLearningProgress;
      }
    }
  }

  const all = await readLocal<UserLearningProgress[]>(PROGRESS_FILE, []);
  const existing = all.find((p) => p.user_id === userId);
  if (existing) return existing;
  all.push(initial);
  await writeLocal(PROGRESS_FILE, all);
  return initial;
}

export async function saveUserProgressAsync(
  progress: UserLearningProgress
): Promise<UserLearningProgress> {
  const next: UserLearningProgress = {
    ...progress,
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("user_learning_progress")
      .upsert(next, { onConflict: "user_id" })
      .select()
      .single();
    if (!error && data) return data as UserLearningProgress;
  }

  const all = await readLocal<UserLearningProgress[]>(PROGRESS_FILE, []);
  const idx = all.findIndex((p) => p.user_id === next.user_id);
  if (idx >= 0) all[idx] = next;
  else all.push(next);
  await writeLocal(PROGRESS_FILE, all);
  return next;
}

export async function saveTaskSubmissionAsync(
  sub: Omit<DailyTaskSubmission, "id" | "created_at">
): Promise<DailyTaskSubmission> {
  const record: DailyTaskSubmission = {
    ...sub,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("daily_task_submissions")
      .insert(record)
      .select()
      .single();
    if (!error && data) return data as DailyTaskSubmission;
  }

  const all = await readLocal<DailyTaskSubmission[]>(SUBMISSIONS_FILE, []);
  all.unshift(record);
  await writeLocal(SUBMISSIONS_FILE, all.slice(0, 200));
  return record;
}

