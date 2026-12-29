export const PRACTICE_STORAGE_KEYS = {
  shopkori: "bugtorelease_shopkori_bugs_v1",
  drills: "bugtorelease_drills_progress_v1",
  api: "bugtorelease_api_challenges_v1",
  sql: "bugtorelease_sql_challenges_v1",
  python: "bugtorelease_python_challenges_v1",
  github: "bugtorelease_github_verified_v1",
  sessionId: "bugtorelease_lab_session_id_v1",
  labProfile: "bugtorelease_lab_profile_v1",
} as const;

export interface LabProfile {
  email: string;
  fullName: string;
}

export function getLabProfile(): LabProfile | null {
  try {
    const raw = localStorage.getItem(PRACTICE_STORAGE_KEYS.labProfile);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LabProfile>;
    if (!parsed?.email) return null;
    return {
      email: String(parsed.email).trim().toLowerCase(),
      fullName: String(parsed.fullName || "").trim(),
    };
  } catch {
    return null;
  }
}

export function setLabProfile(profile: LabProfile | null): void {
  try {
    if (!profile) {
      localStorage.removeItem(PRACTICE_STORAGE_KEYS.labProfile);
    } else {
      localStorage.setItem(
        PRACTICE_STORAGE_KEYS.labProfile,
        JSON.stringify({
          email: profile.email.trim().toLowerCase(),
          fullName: profile.fullName.trim(),
        })
      );
    }
  } catch {
    // ignore
  }
}

export function getOrCreateLabSessionId(): string {
  try {
    const existing = localStorage.getItem(PRACTICE_STORAGE_KEYS.sessionId);
    if (existing && existing.trim()) return existing.trim();
    const generated = `LAB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    localStorage.setItem(PRACTICE_STORAGE_KEYS.sessionId, generated);
    return generated;
  } catch {
    return "LAB-GUEST";
  }
}

export async function syncPracticeProgressToServer(user?: {
  id?: string | null;
  email?: string | null;
  fullName?: string | null;
}): Promise<void> {
  try {
    const sessionId = getOrCreateLabSessionId();
    const summary = getPracticeProgress();
    await fetch("/api/lab/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        userId: user?.id ?? null,
        email: user?.email ?? null,
        fullName: user?.fullName ?? null,
        summary,
      }),
    });
  } catch {
    // Non-blocking background telemetry
  }
}

export const PRACTICE_TOTALS = {
  shopkori: 8,
  drills: 14, // 4 BVA + 10 HTTP
  api: 6,
  sql: 6,
  python: 5,
} as const;

export interface PracticeProgressSummary {
  shopkoriDone: number;
  drillsDone: number;
  apiDone: number;
  sqlDone: number;
  pythonDone: number;
  githubVerified: boolean;
  overallPercent: number;
}

function readArrayCount(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function readGithubVerified(): boolean {
  try {
    const raw = localStorage.getItem(PRACTICE_STORAGE_KEYS.github);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { verified?: boolean };
    return Boolean(parsed?.verified);
  } catch {
    return false;
  }
}

export function getPracticeProgress(): PracticeProgressSummary {
  const shopkoriDone = Math.min(
    PRACTICE_TOTALS.shopkori,
    readArrayCount(PRACTICE_STORAGE_KEYS.shopkori)
  );
  const drillsDone = Math.min(
    PRACTICE_TOTALS.drills,
    readArrayCount(PRACTICE_STORAGE_KEYS.drills)
  );
  const apiDone = Math.min(
    PRACTICE_TOTALS.api,
    readArrayCount(PRACTICE_STORAGE_KEYS.api)
  );
  const sqlDone = Math.min(
    PRACTICE_TOTALS.sql,
    readArrayCount(PRACTICE_STORAGE_KEYS.sql)
  );
  const pythonDone = Math.min(
    PRACTICE_TOTALS.python,
    readArrayCount(PRACTICE_STORAGE_KEYS.python)
  );
  const githubVerified = readGithubVerified();

  // Core 4 labs determine certificate eligibility (>=80%), with Automation Track shown alongside
  const avg =
    (shopkoriDone / PRACTICE_TOTALS.shopkori +
      drillsDone / PRACTICE_TOTALS.drills +
      apiDone / PRACTICE_TOTALS.api +
      sqlDone / PRACTICE_TOTALS.sql) /
    4;

  return {
    shopkoriDone,
    drillsDone,
    apiDone,
    sqlDone,
    pythonDone,
    githubVerified,
    overallPercent: Math.round(avg * 100),
  };
}
