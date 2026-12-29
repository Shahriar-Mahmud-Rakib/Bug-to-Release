import { NextResponse } from "next/server";
import {
  getAuthenticatedLearner,
  getOrInitUserProgressAsync,
  saveUserProgressAsync,
} from "@/lib/learn-storage";
import { findOrderForTracking } from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const learner = await getAuthenticatedLearner(request);
    if (!learner) {
      return NextResponse.json(
        { error: "Please sign in first to unlock Pro Days." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      email?: string;
      orderRef?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const orderRef = (body.orderRef ?? "").trim().replace(/^#/, "");

    if (!isValidEmail(email) || !orderRef) {
      return NextResponse.json(
        { error: "Please enter your order Email and 6-digit Order ID / TrxID." },
        { status: 400 }
      );
    }

    const order = await findOrderForTracking(email, orderRef);
    if (!order || order.status !== "verified") {
      return NextResponse.json(
        {
          error:
            "No verified order found for that Email & Order ID. Please check /track-order.",
        },
        { status: 404 }
      );
    }

    const progress = await getOrInitUserProgressAsync(
      learner.id,
      learner.email
    );

    const updated = await saveUserProgressAsync({
      ...progress,
      is_pro_unlocked: true,
      pro_order_code: order.order_code || order.transaction_id,
    });

    return NextResponse.json({
      unlocked: true,
      progress: updated,
      message: "Pro Track unlocked! Days 6–30 are now accessible.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to unlock Pro Track.",
      },
      { status: 500 }
    );
  }
}

