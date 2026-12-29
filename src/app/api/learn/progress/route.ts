import { NextResponse } from "next/server";
import {
  getAuthenticatedLearner,
  getOrInitUserProgressAsync,
  listLearningDaysAsync,
  saveUserProgressAsync,
} from "@/lib/learn-storage";
import { listOrders } from "@/lib/storage";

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

    let progress = await getOrInitUserProgressAsync(
      learner.id,
      learner.email
    );

    // Automatic email-based PRO unlock for direct Book 01 buyers
    if (!progress.is_pro_unlocked) {
      const orders = await listOrders();
      const verifiedBookOrder = orders.find(
        (o) =>
          o.status === "verified" &&
          o.email.trim().toLowerCase() === learner.email &&
          (o.book_slug === "the-first-bug" ||
            o.book_title.toLowerCase().includes("first bug"))
      );

      if (verifiedBookOrder) {
        progress = await saveUserProgressAsync({
          ...progress,
          is_pro_unlocked: true,
          pro_order_code:
            verifiedBookOrder.order_code ||
            verifiedBookOrder.transaction_id ||
            verifiedBookOrder.id,
          unlocked_day: Math.max(progress.unlocked_day || 1, 6),
        });
      }
    }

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
