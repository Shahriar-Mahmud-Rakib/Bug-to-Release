import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllEbooksAsync } from "@/lib/catalog";
import { sendPaymentVerifiedEmail } from "@/lib/mailer";
import {
  deleteOrder,
  updateOrderStatus,
  type OrderStatus,
} from "@/lib/storage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: OrderStatus };
    const status = body.status;

    if (status !== "pending" && status !== "verified" && status !== "rejected") {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await updateOrderStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (status === "verified") {
      const books = await getAllEbooksAsync();
      const matchedBook = books.find((b) =>
        updated.book_slug
          ? b.slug === updated.book_slug
          : b.id === updated.book_id
      );
      const downloadUrl =
        matchedBook?.downloadUrl ||
        "/downloads/mobile-app-testing-checklist.pdf";

      await sendPaymentVerifiedEmail({
        to: updated.email,
        name: updated.name,
        orderCode: updated.order_code || updated.id.slice(0, 6).toUpperCase(),
        bookTitle: updated.book_title,
        transactionId: updated.transaction_id,
        downloadUrl,
      });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteOrder(id);
    if (!deleted) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete order" },
      { status: 500 }
    );
  }
}

