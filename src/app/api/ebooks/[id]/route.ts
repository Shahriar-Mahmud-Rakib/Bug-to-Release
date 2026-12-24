import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteEbookAsync, saveEbookAsync } from "@/lib/catalog";
import type { EbookItem } from "@/lib/config";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<EbookItem> & {
      pdfName?: string;
    };

    const title = body.title?.trim() || "";
    const subtitle = body.subtitle?.trim() || "";
    if (!title || !subtitle) {
      return NextResponse.json(
        { error: "Title and subtitle are required." },
        { status: 400 }
      );
    }

    const ebook = await saveEbookAsync({
      id,
      slug: body.slug?.trim() || id,
      seriesLabel: body.seriesLabel?.trim() || "SQA Playbook",
      title,
      subtitle,
      description: body.description?.trim() || subtitle,
      status: body.status || "available",
      badge: body.badge?.trim() || "Available Now",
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

    return NextResponse.json({ ebook });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update e-book" },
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
    await deleteEbookAsync(id);
    revalidatePath("/");
    revalidatePath("/ebooks");
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete e-book" },
      { status: 500 }
    );
  }
}

