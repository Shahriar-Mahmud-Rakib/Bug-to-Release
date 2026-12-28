import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getAllEbooksAsync, getUploadedPdfAsync } from "@/lib/catalog";
import { verifyDownloadToken } from "@/lib/download-token";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  findVerifiedOrderForDownload,
  incrementOrderDownloadCount,
} from "@/lib/storage";
import { isValidEmail } from "@/lib/validation";

const MAX_DOWNLOADS = 5;

function sanitizeWinAnsi(input: string): string {
  // StandardFonts.Helvetica uses WinAnsi encoding; keep ASCII printable + bullet
  return input.replace(/[^\x20-\x7E\u2022]/g, "").replace(/\s+/g, " ").trim();
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function fetchPdfBuffer(
  storagePath: string | undefined,
  downloadUrl: string | undefined,
  bookId: string
): Promise<ArrayBuffer | null> {
  const supabaseAdmin = getSupabaseAdmin();
  const candidatePath =
    storagePath ||
    (bookId === "book-1" ? "The First Bug - Manual SQA Book 1.pdf" : undefined);

  if (candidatePath && supabaseAdmin) {
    const { data, error } = await supabaseAdmin.storage
      .from("private-books")
      .download(candidatePath);
    if (!error && data) {
      return await data.arrayBuffer();
    }

    // If hardcoded fallback name didn't match, list bucket and pick first PDF for book-1
    if (!storagePath && bookId === "book-1") {
      const { data: files } = await supabaseAdmin.storage
        .from("private-books")
        .list("", { limit: 20 });
      const firstPdf = files?.find((f) =>
        f.name.toLowerCase().endsWith(".pdf")
      );
      if (firstPdf) {
        const { data: listedData, error: listedErr } = await supabaseAdmin.storage
          .from("private-books")
          .download(firstPdf.name);
        if (!listedErr && listedData) {
          return await listedData.arrayBuffer();
        }
      }
    }

    if (storagePath) {
      throw new Error(
        error?.message || "Failed to download PDF from private-books."
      );
    }
  }

  if (storagePath && !supabaseAdmin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for private-books download."
    );
  }

  if (downloadUrl && downloadUrl.startsWith("/api/files/")) {
    const fileId = downloadUrl.replace("/api/files/", "").split("?")[0];
    const uploaded = await getUploadedPdfAsync(fileId);
    if (uploaded) {
      return uploaded.buffer.buffer.slice(
        uploaded.buffer.byteOffset,
        uploaded.buffer.byteOffset + uploaded.buffer.byteLength
      ) as ArrayBuffer;
    }
  }

  if (downloadUrl && /^https?:\/\//i.test(downloadUrl)) {
    const res = await fetch(downloadUrl, { signal: AbortSignal.timeout(15000) });
    if (res.ok) {
      return await res.arrayBuffer();
    }
  }

  return null;
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`book-download:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many download requests. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const token = (searchParams.get("token") || "").trim();

    if (!token) {
      return NextResponse.json(
        {
          error:
            "Missing one-time download token. Please download your book from /track-order.",
        },
        { status: 401 }
      );
    }

    const tokenCheck = verifyDownloadToken(token);
    if (!tokenCheck.valid || !tokenCheck.payload) {
      return NextResponse.json(
        { error: tokenCheck.error || "Invalid or expired download token." },
        { status: 401 }
      );
    }

    const { orderId, email, expectedCount } = tokenCheck.payload;
    if (!orderId || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid token payload." },
        { status: 400 }
      );
    }

    const order = await findVerifiedOrderForDownload(orderId, email);
    if (!order) {
      return NextResponse.json(
        {
          error:
            "Verified order not found. Please ensure your payment is verified and email/order ID match.",
        },
        { status: 404 }
      );
    }

    const currentDownloads = order.download_count ?? 0;
    if (currentDownloads >= MAX_DOWNLOADS) {
      return NextResponse.json(
        {
          error:
            "Maximum download limit (5/5) reached for this order. Please contact bugtorelease@gmail.com to reset your download access.",
        },
        { status: 403 }
      );
    }

    if (currentDownloads !== expectedCount) {
      return NextResponse.json(
        {
          error:
            "This one-time download link has already been used. Please generate a fresh download from /track-order.",
        },
        { status: 403 }
      );
    }

    const books = await getAllEbooksAsync();
    const matchedBook = books.find((b) =>
      order.book_id
        ? b.id === order.book_id
        : order.book_slug
        ? b.slug === order.book_slug
        : false
    );

    if (!matchedBook) {
      return NextResponse.json(
        { error: "Purchased book record not found." },
        { status: 404 }
      );
    }

    const pdfBuffer = await fetchPdfBuffer(
      matchedBook.storagePath,
      matchedBook.downloadUrl,
      matchedBook.id
    );
    if (!pdfBuffer) {
      return NextResponse.json(
        {
          error:
            "Book PDF is not available in storage yet. Please contact bugtorelease@gmail.com.",
        },
        { status: 404 }
      );
    }

    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontSize = 7.5;
    const rawWatermark = `Licensed to: ${order.name} | ${order.email} | ${order.whatsapp} | Order #${order.id
      .slice(0, 8)
      .toUpperCase()} \u2022 Bug to Release`;
    const watermarkText = sanitizeWinAnsi(rawWatermark);

    const pages = pdfDoc.getPages();
    for (const page of pages) {
      const { width } = page.getSize();
      const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
      const x = Math.max(16, (width - textWidth) / 2);
      page.drawText(watermarkText, {
        x,
        y: 14,
        size: fontSize,
        font,
        color: rgb(0.45, 0.48, 0.54),
      });
    }

    const watermarkedBytes = await pdfDoc.save();
    await incrementOrderDownloadCount(order.id, currentDownloads + 1);

    const safeFileName =
      matchedBook.slug === "practical-manual-qa-api-devtools-handbook" ||
      matchedBook.id === "book-1"
        ? "The-First-Bug.pdf"
        : `${(matchedBook.slug || "Bug-to-Release-Book").replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;

    return new NextResponse(Buffer.from(watermarkedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (err) {
    console.error("[books/download] Error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not process secure PDF download.",
      },
      { status: 500 }
    );
  }
}

