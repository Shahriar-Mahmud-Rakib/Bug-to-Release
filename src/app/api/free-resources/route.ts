import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getAllFreeResourcesAsync,
  saveFreeResourceAsync,
  type FreeResourceCategory,
} from "@/lib/catalog";

function toId(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || `free-${Date.now()}`
  );
}

export async function GET() {
  try {
    const resources = await getAllFreeResourcesAsync();
    return NextResponse.json({ resources });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load free resources",
      },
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
    const body = (await request.json()) as {
      id?: string;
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
      id: body.id?.trim() || toId(title),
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

    return NextResponse.json({ resource }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save free resource",
      },
      { status: 500 }
    );
  }
}

