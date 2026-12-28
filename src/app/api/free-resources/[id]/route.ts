import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteFreeResourceAsync,
  saveFreeResourceAsync,
  type FreeResourceCategory,
} from "@/lib/catalog";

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
    const body = (await request.json()) as {
      title?: string;
      subtitle?: string;
      downloadUrl?: string;
      fileName?: string;
      category?: FreeResourceCategory;
      highlights?: string[];
      sortOrder?: number;
      isActive?: boolean;
    };

    const title = body.title?.trim() || "";
    const subtitle = body.subtitle?.trim() || "";
    const downloadUrl = body.downloadUrl?.trim() || "";
    const fileName = body.fileName?.trim() || "resource.pdf";

    if (!title || !subtitle || !downloadUrl) {
      return NextResponse.json(
        { error: "Title, description, and PDF file/URL are required." },
        { status: 400 }
      );
    }

    const resource = await saveFreeResourceAsync({
      id,
      title,
      subtitle,
      downloadUrl,
      fileName,
      category: body.category,
      highlights: Array.isArray(body.highlights)
        ? body.highlights.map((h) => h.trim()).filter(Boolean).slice(0, 3)
        : undefined,
      sortOrder:
        typeof body.sortOrder === "number" ? body.sortOrder : undefined,
      isActive: body.isActive ?? true,
    });

    revalidatePath("/");
    revalidatePath("/free-vault");

    return NextResponse.json({ resource });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update free resource",
      },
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
    await deleteFreeResourceAsync(id);
    revalidatePath("/");
    revalidatePath("/free-vault");
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete free resource",
      },
      { status: 500 }
    );
  }
}

