import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { listOrders } from "@/lib/storage";

export interface FreePdfDownloadEvent {
  id: string;
  resource_id: string;
  resource_title: string;
  user_email: string;
  user_name: string;
  downloaded_at: string;
  boughtBook01?: boolean;
}

const DOWNLOADS_FILE = path.join(
  process.cwd(),
  "data",
  "free-pdf-downloads.json"
);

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

async function readLocalDownloads(): Promise<FreePdfDownloadEvent[]> {
  try {
    const raw = await fs.readFile(DOWNLOADS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FreePdfDownloadEvent[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalDownloads(rows: FreePdfDownloadEvent[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(DOWNLOADS_FILE), { recursive: true });
    await fs.writeFile(DOWNLOADS_FILE, JSON.stringify(rows, null, 2), "utf-8");
  } catch {
    // ignore read-only FS
  }
}

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, supabase] = await Promise.all([
    listOrders(),
    Promise.resolve(getSupabaseAdmin()),
  ]);

  const verifiedBuyerEmails = new Set(
    orders
      .filter((o) => o.status === "verified")
      .map((o) => o.email.trim().toLowerCase())
  );

  let downloads: FreePdfDownloadEvent[] = [];
  const countsByResourceId: Record<string, number> = {};

  if (supabase) {
    const [dlRes, resRows] = await Promise.all([
      supabase
        .from("free_pdf_downloads")
        .select("*")
        .order("downloaded_at", { ascending: false })
        .limit(500),
      supabase.from("free_resources").select("id, download_count"),
    ]);

    if (!dlRes.error && dlRes.data) {
      downloads = dlRes.data as FreePdfDownloadEvent[];
    } else {
      downloads = await readLocalDownloads();
    }

    if (!resRows.error && resRows.data) {
      for (const r of resRows.data as Array<{
        id: string;
        download_count?: number;
      }>) {
        if (typeof r.download_count === "number") {
          countsByResourceId[r.id] = r.download_count;
        }
      }
    }
  } else {
    downloads = await readLocalDownloads();
  }

  // Merge exact counts from download events if download_count column isn't populated yet
  const eventCounts: Record<string, number> = {};
  for (const d of downloads) {
    eventCounts[d.resource_id] = (eventCounts[d.resource_id] || 0) + 1;
  }
  for (const [rid, cnt] of Object.entries(eventCounts)) {
    countsByResourceId[rid] = Math.max(countsByResourceId[rid] || 0, cnt);
  }

  const enriched = downloads.map((d) => ({
    ...d,
    boughtBook01:
      d.user_email !== "guest" &&
      verifiedBuyerEmails.has(d.user_email.trim().toLowerCase()),
  }));

  const totalDownloads = Object.values(countsByResourceId).reduce(
    (sum, n) => sum + n,
    0
  );

  return NextResponse.json({
    downloads: enriched,
    countsByResourceId,
    totalDownloads: Math.max(totalDownloads, enriched.length),
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`vault-dl:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  let body: {
    resourceId?: string;
    resourceTitle?: string;
    userEmail?: string;
    userName?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const resourceId = String(body.resourceId || "").trim().slice(0, 120);
  const resourceTitle = String(body.resourceTitle || "")
    .trim()
    .slice(0, 200);
  const userEmail =
    String(body.userEmail || "")
      .trim()
      .toLowerCase()
      .slice(0, 120) || "guest";
  const userName =
    String(body.userName || "")
      .trim()
      .slice(0, 100) || "Guest";

  if (!resourceId || !resourceTitle) {
    return NextResponse.json(
      { error: "Missing resourceId or resourceTitle" },
      { status: 400 }
    );
  }

  const event: FreePdfDownloadEvent = {
    id: crypto.randomUUID(),
    resource_id: resourceId,
    resource_title: resourceTitle,
    user_email: userEmail,
    user_name: userName,
    downloaded_at: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error: insErr } = await supabase
      .from("free_pdf_downloads")
      .insert(event);

    // Best-effort increment on free_resources.download_count
    const { data: resRow } = await supabase
      .from("free_resources")
      .select("download_count")
      .eq("id", resourceId)
      .maybeSingle();

    if (resRow) {
      const nextCount = Number(resRow.download_count || 0) + 1;
      await supabase
        .from("free_resources")
        .update({ download_count: nextCount })
        .eq("id", resourceId);
    }

    if (!insErr) {
      return NextResponse.json({ ok: true });
    }
  }

  const local = await readLocalDownloads();
  local.unshift(event);
  await writeLocalDownloads(local.slice(0, 500));
  return NextResponse.json({ ok: true });
}

