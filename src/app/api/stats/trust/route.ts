import { NextResponse } from "next/server";
import { getTrustStats } from "@/lib/trust-stats";

export async function GET() {
  try {
    const stats = await getTrustStats();
    return NextResponse.json(stats, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load trust stats",
      },
      { status: 500 }
    );
  }
}

