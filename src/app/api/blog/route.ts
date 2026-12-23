import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllPostsAsync, saveDynamicPost } from "@/lib/blog";

const MAX_IMAGE_DATA_URL_LEN = 1_450_000; // ~1MB binary image encoded as base64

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
    const posts = await getAllPostsAsync();
    return NextResponse.json({ posts });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load posts" },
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
      title?: string;
      slug?: string;
      description?: string;
      content?: string;
      category?: string;
      tags?: string[] | string;
      coverImage?: string | null;
      date?: string;
    };

    const title = body.title?.trim() || "";
    const slug = toSlug(body.slug?.trim() || title);
    const description = body.description?.trim() || "";
    const content = body.content?.trim() || "";
    const category = body.category?.trim() || "Manual QA";
    const coverImage = body.coverImage?.trim() || null;

    if (!title || !slug || !description || !content) {
      return NextResponse.json(
        { error: "Title, slug, description, and content are required." },
        { status: 400 }
      );
    }

    if (coverImage && coverImage.length > MAX_IMAGE_DATA_URL_LEN) {
      return NextResponse.json(
        { error: "Cover image must be under 1 MB." },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => t.trim()).filter(Boolean)
      : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const post = await saveDynamicPost({
      slug,
      title,
      description,
      content,
      category,
      tags,
      coverImage,
      date: body.date?.trim() || new Date().toISOString().slice(0, 10),
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to publish post" },
      { status: 500 }
    );
  }
}

