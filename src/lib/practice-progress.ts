export const PRACTICE_STORAGE_KEYS = {
  shopkori: "bugtorelease_shopkori_bugs_v1",
  drills: "bugtorelease_drills_progress_v1",
  api: "bugtorelease_api_challenges_v1",
  sql: "bugtorelease_sql_challenges_v1",
} as const;

export const PRACTICE_TOTALS = {
  shopkori: 8,
  drills: 14, // 4 BVA + 10 HTTP
  api: 6,
  sql: 6,
} as const;

export interface PracticeProgressSummary {
  shopkoriDone: number;
  drillsDone: number;
  apiDone: number;
  sqlDone: number;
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
    overallPercent: Math.round(avg * 100),
  };
}

