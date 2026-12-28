import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllEbooksAsync } from "@/lib/catalog";
import { incrementCouponUsage, validateCouponForAmount } from "@/lib/coupons";
import { sendOrderVoucherEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createOrder, listOrders, type PaymentMethod } from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

const PHONE_RE = /^[+\d\s-]{7,20}$/;
const TRX_RE = /^[A-Za-z0-9_-]{6,32}$/;

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const orders = await listOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`orders:${ip}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      whatsapp?: string;
      bookId?: string;
      paymentMethod?: PaymentMethod;
      transactionId?: string;
      couponCode?: string;
      website?: string;
    };

    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        {
          message:
            "Order submitted! Your Transaction ID is queued for verification.",
        },
        { status: 201 }
      );
    }

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const whatsapp = (body.whatsapp ?? "").trim();
    const bookId = (body.bookId ?? "").trim();
    const paymentMethod = body.paymentMethod;
    const transactionId = (body.transactionId ?? "").trim();

    if (!name || !email || !whatsapp || !bookId || !transactionId) {
      return NextResponse.json(
        { error: "All fields including Transaction ID are required." },
        { status: 400 }
      );
    }

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter a valid full name (2–100 characters)." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!PHONE_RE.test(whatsapp)) {
      return NextResponse.json(
        { error: "Please provide a valid WhatsApp phone number." },
        { status: 400 }
      );
    }

    if (!TRX_RE.test(transactionId)) {
      return NextResponse.json(
        {
          error:
            "Transaction ID must be 6–32 alphanumeric characters (no spaces).",
        },
        { status: 400 }
      );
    }

    if (
      paymentMethod !== "bKash" &&
      paymentMethod !== "Rocket" &&
      paymentMethod !== "Nagad"
    ) {
      return NextResponse.json(
        { error: "Payment method must be bKash or Rocket." },
        { status: 400 }
      );
    }

    const allBooks = await getAllEbooksAsync();
    const book = allBooks.find((b) => b.id === bookId);
    if (!book) {
      return NextResponse.json(
        { error: "Selected e-book was not found." },
        { status: 400 }
      );
    }

    let finalAmountBdt = book.priceBdt;
    let appliedCouponCode: string | null = null;
    let discountAmount = 0;

    const rawCoupon = (body.couponCode ?? "").trim().toUpperCase();
    if (rawCoupon) {
      const validation = await validateCouponForAmount(rawCoupon, book.priceBdt);
      if (!validation.valid || !validation.coupon) {
        return NextResponse.json(
          { error: validation.error || "Invalid promo code." },
          { status: 400 }
        );
      }
      finalAmountBdt = validation.finalAmount;
      appliedCouponCode = validation.coupon.code;
      discountAmount = validation.discountAmount;
    }

    const order = await createOrder({
      name,
      email,
      whatsapp,
      book_id: book.id,
      book_slug: book.slug,
      book_title: book.title,
      amount_bdt: finalAmountBdt,
      coupon_code: appliedCouponCode,
      discount_amount: discountAmount,
      payment_method: paymentMethod,
      transaction_id: transactionId,
    });

    if (appliedCouponCode) {
      await incrementCouponUsage(appliedCouponCode);
    }

    await sendOrderVoucherEmail({
      to: order.email,
      name: order.name,
      orderCode: order.order_code || order.id.slice(0, 6).toUpperCase(),
      bookTitle: order.book_title,
      amountBdt: order.amount_bdt,
      paymentMethod: order.payment_method,
      transactionId: order.transaction_id,
    });

    return NextResponse.json(
      {
        order,
        message:
          "Order submitted! Your Transaction ID is queued for verification.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit order" },
      { status: 500 }
    );
  }
}
