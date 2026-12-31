import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listLearningDaysAsync } from "@/lib/learn-storage";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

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

  let totalLearners = 0;
  let proLearners = 0;
  let freeLearners = 0;
  let certificatesCount = 0;

  const supabase = getSupabaseAdmin();

  if (supabase) {
    const [{ data: progressRows, error: progErr }, { count: certCount, error: certErr }] =
      await Promise.all([
        supabase
          .from("user_learning_progress")
          .select("is_pro_unlocked"),
        supabase
          .from("certificates")
          .select("code", { count: "exact", head: true }),
      ]);

    if (!progErr && progressRows) {
      totalLearners = progressRows.length;
      proLearners = progressRows.filter((r) => Boolean(r.is_pro_unlocked)).length;
      freeLearners = totalLearners - proLearners;
    } else {
      const localProg = await readJsonArray<{ is_pro_unlocked?: boolean }>(
        path.join(process.cwd(), "data", "learning-progress.json")
      );
      totalLearners = localProg.length;
      proLearners = localProg.filter((r) => Boolean(r.is_pro_unlocked)).length;
      freeLearners = totalLearners - proLearners;
    }

    if (!certErr && typeof certCount === "number") {
      certificatesCount = certCount;
    } else {
      const localCerts = await readJsonArray(
        path.join(process.cwd(), "data", "certificates.json")
      );
      certificatesCount = localCerts.length;
    }
  } else {
    const localProg = await readJsonArray<{ is_pro_unlocked?: boolean }>(
      path.join(process.cwd(), "data", "learning-progress.json")
    );
    totalLearners = localProg.length;
    proLearners = localProg.filter((r) => Boolean(r.is_pro_unlocked)).length;
    freeLearners = totalLearners - proLearners;

    const localCerts = await readJsonArray(
      path.join(process.cwd(), "data", "certificates.json")
    );
    certificatesCount = localCerts.length;
  }

  const days = await listLearningDaysAsync();

  return NextResponse.json({
    learners: {
      total: totalLearners,
      free: freeLearners,
      pro: proLearners,
    },
    certificatesCount,
    learningDaysCount: days.length,
  });
}

