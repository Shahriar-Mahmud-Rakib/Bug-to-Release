import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteBlogPost,
  getPostBySlugAsync,
  saveDynamicPost,
} from "@/lib/blog";

const MAX_IMAGE_DATA_URL_LEN = 1_450_000;

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const post = await getPostBySlugAsync(slug);
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load post" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug: originalSlug } = await context.params;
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
    const targetSlug = toSlug(body.slug?.trim() || originalSlug);
    const description = body.description?.trim() || "";
    const content = body.content?.trim() || "";
    const category = body.category?.trim() || "Manual QA";
    const coverImage = body.coverImage?.trim() || null;

    if (!title || !targetSlug || !description || !content) {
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

    if (targetSlug !== originalSlug) {
      await deleteBlogPost(originalSlug);
    }

    const post = await saveDynamicPost({
      slug: targetSlug,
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
    revalidatePath(`/blog/${originalSlug}`);
    revalidatePath(`/blog/${targetSlug}`);

    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    await deleteBlogPost(slug);

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete post" },
      { status: 500 }
    );
  }
}

