import { NextResponse } from "next/server";
import {
  getAuthenticatedLearner,
  getOrInitUserProgressAsync,
  listLearningDaysAsync,
} from "@/lib/learn-storage";

export async function GET(request: Request) {
  try {
    const days = await listLearningDaysAsync();
    const learner = await getAuthenticatedLearner(request);

    if (!learner) {
      return NextResponse.json({
        authenticated: false,
        days,
        progress: null,
      });
    }

    const progress = await getOrInitUserProgressAsync(
      learner.id,
      learner.email
    );

    return NextResponse.json({
      authenticated: true,
      days,
      progress,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load learning progress.",
      },
      { status: 500 }
    );
  }
}

