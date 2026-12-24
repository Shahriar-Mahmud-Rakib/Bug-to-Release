import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const DATA_DIR = path.join(process.cwd(), "data");
const BLOG_STORE_FILE = path.join(DATA_DIR, "blog-posts.json");

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  readingTime: string;
  author: string;
  coverImage?: string | null;
  featured?: boolean;
  source?: "mdx" | "dynamic";
}

export interface BlogPost extends BlogPostMeta {
  content: string;
  headings: BlogHeading[];
}

export interface StoredBlogPost {
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  cover_image?: string | null;
  date: string;
  author: string;
  created_at: string;
  updated_at: string;
}

function getSupabaseClient(admin = false): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    (admin ? process.env.SUPABASE_SERVICE_ROLE_KEY : undefined) ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[`*_~()[\]{}<>!@#$%^&+=.,:;'"?/\\|]/g, "")
    .replace(/\s+/g, "-");
}

export function extractHeadings(markdown: string): BlogHeading[] {
  const lines = markdown.split("\n");
  const headings: BlogHeading[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const text = h2[1].trim();
      headings.push({ id: slugifyHeading(text), text, level: 2 });
      continue;
    }
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      const text = h3[1].trim();
      headings.push({ id: slugifyHeading(text), text, level: 3 });
    }
  }
  return headings;
}

function readMdxPostsSync(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));

  return files.map((file) => {
    const slug = file.replace(/\.mdx?$/, "");
    const fullPath = path.join(BLOG_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const { data, content } = matter(raw);
    const stats = readingTime(content);

    return {
      slug,
      title: (data.title as string) || slug,
      description: (data.description as string) || "",
      date: (data.date as string) || "2026-12-01",
      category: (data.category as string) || "Manual QA",
      tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
      readingTime: stats.text,
      author: (data.author as string) || "Bug to Release",
      coverImage: (data.coverImage as string) || null,
      featured: Boolean(data.featured),
      source: "mdx",
      content,
      headings: extractHeadings(content),
    };
  });
}

async function readLocalDynamicPosts(): Promise<StoredBlogPost[]> {
  try {
    const raw = await fsp.readFile(BLOG_STORE_FILE, "utf-8");
    return JSON.parse(raw) as StoredBlogPost[];
  } catch {
    return [];
  }
}

async function writeLocalDynamicPosts(posts: StoredBlogPost[]): Promise<void> {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  await fsp.writeFile(BLOG_STORE_FILE, JSON.stringify(posts, null, 2), "utf-8");
}

async function readDynamicPosts(): Promise<StoredBlogPost[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("date", { ascending: false });
    if (!error && data) {
      return data as StoredBlogPost[];
    }
  }
  return readLocalDynamicPosts();
}

function storedToBlogPost(item: StoredBlogPost): BlogPost {
  const stats = readingTime(item.content || "");
  return {
    slug: item.slug,
    title: item.title,
    description: item.description,
    date: item.date,
    category: item.category,
    tags: Array.isArray(item.tags) ? item.tags : [],
    readingTime: stats.text,
    author: item.author || "Bug to Release",
    coverImage: item.cover_image || null,
    featured: false,
    source: "dynamic",
    content: item.content,
    headings: extractHeadings(item.content || ""),
  };
}

export async function getAllPostsAsync(): Promise<BlogPostMeta[]> {
  const mdxPosts = readMdxPostsSync();
  const dynamicPosts = (await readDynamicPosts()).map(storedToBlogPost);

  const bySlug = new Map<string, BlogPost>();
  for (const p of mdxPosts) bySlug.set(p.slug, p);
  for (const p of dynamicPosts) bySlug.set(p.slug, p);

  return Array.from(bySlug.values())
    .map((post): BlogPostMeta => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      date: post.date,
      category: post.category,
      tags: post.tags,
      readingTime: post.readingTime,
      author: post.author,
      coverImage: post.coverImage,
      featured: post.featured,
      source: post.source,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlugAsync(
  slug: string
): Promise<BlogPost | null> {
  const dynamicPosts = await readDynamicPosts();
  const dynamicMatch = dynamicPosts.find((p) => p.slug === slug);
  if (dynamicMatch) {
    return storedToBlogPost(dynamicMatch);
  }

  const mdxPosts = readMdxPostsSync();
  return mdxPosts.find((p) => p.slug === slug) ?? null;
}

export async function saveDynamicPost(input: {
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  coverImage?: string | null;
  date?: string;
}): Promise<BlogPost> {
  const now = new Date().toISOString();
  const date = input.date || now.slice(0, 10);
  const record: StoredBlogPost = {
    slug: input.slug,
    title: input.title,
    description: input.description,
    content: input.content,
    category: input.category,
    tags: input.tags,
    cover_image: input.coverImage || null,
    date,
    author: "Bug to Release",
    created_at: now,
    updated_at: now,
  };

  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("blog_posts")
      .upsert(record, { onConflict: "slug" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return storedToBlogPost(data as StoredBlogPost);
  }

  const existing = await readLocalDynamicPosts();
  const idx = existing.findIndex((p) => p.slug === record.slug);
  if (idx >= 0) {
    record.created_at = existing[idx].created_at;
    existing[idx] = record;
  } else {
    existing.unshift(record);
  }
  await writeLocalDynamicPosts(existing);
  return storedToBlogPost(record);
}

export async function deleteBlogPost(slug: string): Promise<boolean> {
  let deleted = false;
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { error } = await supabase
      .from("blog_posts")
      .delete()
      .eq("slug", slug);
    if (error) throw new Error(error.message);
    deleted = true;
  } else {
    const existing = await readLocalDynamicPosts();
    const filtered = existing.filter((p) => p.slug !== slug);
    if (filtered.length !== existing.length) {
      await writeLocalDynamicPosts(filtered);
      deleted = true;
    }
  }

  // Also remove static MDX file if it exists so starter posts can be deleted from /admin
  const mdxPath = path.join(BLOG_DIR, `${slug}.mdx`);
  const mdPath = path.join(BLOG_DIR, `${slug}.md`);
  for (const target of [mdxPath, mdPath]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ target)) {
        await fsp.unlink(/*turbopackIgnore: true*/ target);
        deleted = true;
      }
    } catch {
      // Ignore on read-only serverless filesystems (e.g. Vercel)
    }
  }

  return deleted;
}

// Keep sync helpers for generateStaticParams if needed
export function getAllPosts(): BlogPostMeta[] {
  return readMdxPostsSync()
    .map((post): BlogPostMeta => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      date: post.date,
      category: post.category,
      tags: post.tags,
      readingTime: post.readingTime,
      author: post.author,
      coverImage: post.coverImage,
      featured: post.featured,
      source: post.source,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
