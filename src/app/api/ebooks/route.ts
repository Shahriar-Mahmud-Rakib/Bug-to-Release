import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllEbooksAsync, saveEbookAsync } from "@/lib/catalog";
import type { EbookItem } from "@/lib/config";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  try {
    const authed = await isAdminAuthenticated();
    const ebooks = await getAllEbooksAsync();
    if (authed) {
      return NextResponse.json({ ebooks });
    }
    const publicEbooks = ebooks.map((ebook) => {
      const { downloadUrl, pdfName, ...rest } = ebook;
      void downloadUrl;
      void pdfName;
      return rest;
    });
    return NextResponse.json({ ebooks: publicEbooks });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load ebooks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<EbookItem> & {
      pdfName?: string;
    };

    const title = body.title?.trim() || "";
    const subtitle = body.subtitle?.trim() || "";
    const description = body.description?.trim() || subtitle;
    const slug = toSlug(body.slug?.trim() || title);
    const id = body.id?.trim() || slug || `book-${Date.now()}`;

    if (!title || !subtitle) {
      return NextResponse.json(
        { error: "Title and subtitle are required." },
        { status: 400 }
      );
    }

    const ebook = await saveEbookAsync({
      id,
      slug: slug || id,
      seriesLabel: body.seriesLabel?.trim() || "SQA Playbook",
      title,
      subtitle,
      description,
      status: body.status || "available",
      badge:
        body.badge?.trim() ||
        (body.status === "upcoming"
          ? "Upcoming"
          : body.status === "bundle"
          ? "Save 30%"
          : "Available Now"),
      priceBdt: Number(body.priceBdt ?? 199),
      originalPriceBdt: body.originalPriceBdt
        ? Number(body.originalPriceBdt)
        : undefined,
      priceUsd: Number(body.priceUsd ?? 9.99),
      originalPriceUsd: body.originalPriceUsd
        ? Number(body.originalPriceUsd)
        : undefined,
      pages: body.pages?.trim() || "150+ Pages",
      format: body.format?.trim() || "PDF",
      highlights: Array.isArray(body.highlights)
        ? body.highlights.filter(Boolean)
        : [],
      chapters: Array.isArray(body.chapters) ? body.chapters : [],
      gumroadUrl: body.gumroadUrl?.trim() || undefined,
      downloadUrl: body.downloadUrl?.trim() || undefined,
      pdfName: body.pdfName?.trim() || undefined,
      coverImage: body.coverImage?.trim() || undefined,
    });

    revalidatePath("/");
    revalidatePath("/ebooks");

    return NextResponse.json({ ebook }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save e-book" },
      { status: 500 }
    );
  }
}

