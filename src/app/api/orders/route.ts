import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllEbooksAsync } from "@/lib/catalog";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createOrder, listOrders, type PaymentMethod } from "@/lib/storage";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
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
    const transactionId = (body.transactionId ?? "").trim().toUpperCase();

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

    if (email.length > 254 || !EMAIL_RE.test(email)) {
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

    const order = await createOrder({
      name,
      email,
      whatsapp,
      book_id: book.id,
      book_title: book.title,
      amount_bdt: book.priceBdt,
      payment_method: paymentMethod,
      transaction_id: transactionId,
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
