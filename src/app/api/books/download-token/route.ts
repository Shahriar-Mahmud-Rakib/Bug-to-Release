import { NextResponse } from "next/server";
import { createDownloadToken } from "@/lib/download-token";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { findVerifiedOrderForDownload } from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

const MAX_DOWNLOADS = 5;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`download-token:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many download attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      orderId?: string;
      email?: string;
    };

    const orderId = (body.orderId ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();

    if (!orderId || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Valid orderId and email are required." },
        { status: 400 }
      );
    }

    const order = await findVerifiedOrderForDownload(orderId, email);
    if (!order) {
      return NextResponse.json(
        {
          error:
            "Verified order not found. Please verify your payment status first.",
        },
        { status: 404 }
      );
    }

    const currentCount = order.download_count ?? 0;
    if (currentCount >= MAX_DOWNLOADS) {
      return NextResponse.json(
        {
          error:
            "Maximum download limit (5/5) reached for this order. Please contact bugtorelease@gmail.com to reset your download access.",
        },
        { status: 403 }
      );
    }

    const token = createDownloadToken({
      orderId: order.id,
      email: order.email,
      expectedCount: currentCount,
      ttlMs: 60_000,
    });

    return NextResponse.json({
      token,
      expiresInSeconds: 60,
      downloadUrl: `/api/books/download?token=${encodeURIComponent(token)}`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate download token.",
      },
      { status: 500 }
    );
  }
}

