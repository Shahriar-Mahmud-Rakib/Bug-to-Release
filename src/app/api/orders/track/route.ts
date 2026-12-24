import { NextResponse } from "next/server";
import { getAllEbooksAsync } from "@/lib/catalog";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { findOrderForTracking } from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`order-track:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many tracking attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      ref?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const ref = (body.ref ?? "").trim().replace(/^#/, "");

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!ref || ref.length < 4 || ref.length > 40) {
      return NextResponse.json(
        { error: "Please enter your 6-digit Order ID or Transaction ID." },
        { status: 400 }
      );
    }

    const order = await findOrderForTracking(email, ref);
    if (!order) {
      return NextResponse.json(
        {
          error:
            "No matching order found. Please double-check your Email and Order ID / TrxID.",
        },
        { status: 404 }
      );
    }

    let downloadUrl: string | null = null;
    if (order.status === "verified") {
      const books = await getAllEbooksAsync();
      const matchedBook = books.find((b) =>
        order.book_slug ? b.slug === order.book_slug : b.id === order.book_id
      );
      downloadUrl =
        matchedBook?.downloadUrl || "/downloads/mobile-app-testing-checklist.pdf";
    }

    return NextResponse.json({
      order: {
        orderCode: order.order_code || null,
        transactionId: order.transaction_id,
        email: order.email,
        name: order.name,
        bookTitle: order.book_title,
        amountBdt: order.amount_bdt,
        paymentMethod: order.payment_method,
        status: order.status,
        createdAt: order.created_at,
      },
      downloadUrl,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not track order." },
      { status: 500 }
    );
  }
}

