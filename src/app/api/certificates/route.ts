import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isValidEmail } from "@/lib/validation";

export interface CertificateRecord {
  code: string;
  full_name: string;
  email: string;
  tier: string;
  practice_percent: number;
  issued_at: string;
}

const CERTS_FILE = path.join(process.cwd(), "data", "certificates.json");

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

async function readLocalCerts(): Promise<CertificateRecord[]> {
  try {
    const raw = await fs.readFile(CERTS_FILE, "utf-8");
    return JSON.parse(raw) as CertificateRecord[];
  } catch {
    return [];
  }
}

async function writeLocalCerts(certs: CertificateRecord[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(CERTS_FILE), { recursive: true });
    await fs.writeFile(CERTS_FILE, JSON.stringify(certs, null, 2), "utf-8");
  } catch {
    // ignore read-only fs
  }
}

export async function findCertificateByCode(
  rawCode: string
): Promise<CertificateRecord | null> {
  const code = rawCode.trim().toUpperCase();
  if (!/^BTR-QA-[A-Z0-9]{4,}$/.test(code)) return null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .eq("code", code)
      .maybeSingle();
    if (!error && data) return data as CertificateRecord;
  }

  const local = await readLocalCerts();
  return local.find((c) => c.code === code) ?? null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      code?: string;
      fullName?: string;
      email?: string;
      tier?: string;
      practicePercent?: number;
    };

    const code = (body.code ?? "").trim().toUpperCase();
    const fullName = (body.fullName ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const tier = (body.tier ?? "Practice Lab").trim();
    const practicePercent = Number(body.practicePercent ?? 80);

    if (!/^BTR-QA-[A-Z0-9]{4,}$/.test(code)) {
      return NextResponse.json(
        { error: "Invalid certificate code format." },
        { status: 400 }
      );
    }
    if (fullName.length < 2 || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Valid Full Name and Email are required." },
        { status: 400 }
      );
    }
    if (practicePercent < 80) {
      return NextResponse.json(
        { error: "Complete at least 80% of Practice Lab to earn a certificate." },
        { status: 403 }
      );
    }

    const record: CertificateRecord = {
      code,
      full_name: fullName,
      email,
      tier,
      practice_percent: practicePercent,
      issued_at: new Date().toISOString(),
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      await supabase
        .from("certificates")
        .upsert(record, { onConflict: "code" });
    }

    const local = await readLocalCerts();
    const idx = local.findIndex((c) => c.code === code);
    if (idx >= 0) local[idx] = record;
    else local.unshift(record);
    await writeLocalCerts(local);

    return NextResponse.json({ certificate: record }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to issue certificate.",
      },
      { status: 500 }
    );
  }
}

