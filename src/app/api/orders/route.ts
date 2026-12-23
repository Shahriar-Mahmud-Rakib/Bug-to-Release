import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllEbooksAsync } from "@/lib/catalog";
import { createOrder, listOrders, type PaymentMethod } from "@/lib/storage";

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
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      whatsapp?: string;
      bookId?: string;
      paymentMethod?: PaymentMethod;
      transactionId?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim() || "";
    const whatsapp = body.whatsapp?.trim() || "";
    const bookId = body.bookId?.trim() || "";
    const paymentMethod = body.paymentMethod;
    const transactionId = body.transactionId?.trim() || "";

    if (!name || !email || !whatsapp || !bookId || !transactionId) {
      return NextResponse.json(
        { error: "All fields including Transaction ID are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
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
      transaction_id: transactionId.toUpperCase(),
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

