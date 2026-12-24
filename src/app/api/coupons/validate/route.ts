import { NextResponse } from "next/server";
import { getAllEbooksAsync } from "@/lib/catalog";
import { validateCouponForAmount } from "@/lib/coupons";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`coupon-validate:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many promo code attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      code?: string;
      bookId?: string;
    };

    const code = (body.code ?? "").trim().toUpperCase();
    const bookId = (body.bookId ?? "").trim();

    if (!code || !bookId) {
      return NextResponse.json(
        { error: "Promo code and book selection are required." },
        { status: 400 }
      );
    }

    const books = await getAllEbooksAsync();
    const book = books.find((b) => b.id === bookId);
    if (!book) {
      return NextResponse.json(
        { error: "Selected e-book was not found." },
        { status: 404 }
      );
    }

    const result = await validateCouponForAmount(code, book.priceBdt);
    if (!result.valid || !result.coupon) {
      return NextResponse.json(
        { error: result.error || "Invalid promo code." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      discountType: result.coupon.discount_type,
      discountValue: result.coupon.discount_value,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to validate code" },
      { status: 500 }
    );
  }
}

