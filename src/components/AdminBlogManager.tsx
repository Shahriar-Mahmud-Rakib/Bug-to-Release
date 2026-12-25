"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Edit3,
  ExternalLink,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { BLOG_CATEGORIES } from "@/lib/config";
import type { BlogPost, BlogPostMeta } from "@/lib/blog";

const MAX_BYTES = 1024 * 1024; // 1 MB
const CATEGORIES = BLOG_CATEGORIES.filter((c) => c !== "All");

interface AdminBlogManagerProps {
  posts: BlogPostMeta[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export function AdminBlogManager({
  posts,
  onRefresh,
  onToast,
}: AdminBlogManagerProps) {
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0] || "Manual QA");
  const [tags, setTags] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState<string>("");
  const [content, setContent] = useState("");

  const [saving, setSaving] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [error, setError] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const inlineImgInputRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setEditingSlug(null);
    setTitle("");
    setSlug("");
    setCategory(CATEGORIES[0] || "Manual QA");
    setTags("");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setCoverImage("");
    setContent("");
    setError("");
  }

  function startNewPost() {
    resetForm();
    setShowForm(true);
  }

  async function startEditPost(targetSlug: string) {
    setError("");
    setLoadingEdit(true);
    try {
      const res = await fetch(`/api/blog/${targetSlug}`);
      const data = (await res.json()) as { post?: BlogPost; error?: string };
      if (!res.ok || !data.post) {
        setError(data.error || "Could not load blog post.");
        return;
      }
      const p = data.post;
      setEditingSlug(p.slug);
      setTitle(p.title);
      setSlug(p.slug);
      setCategory(p.category);
      setTags((p.tags || []).join(", "));
      setDate(p.date || new Date().toISOString().slice(0, 10));
      setDescription(p.description);
      setCoverImage(p.coverImage || "");
      setContent(p.content);
      setShowForm(true);
    } catch {
      setError("Network error loading post.");
    } finally {
      setLoadingEdit(false);
    }
  }

  async function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WebP, GIF).");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(
        `Cover image is ${(file.size / 1024 / 1024).toFixed(
          2
        )} MB. Must be under 1 MB.`
      );
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCoverImage(dataUrl);
    } catch {
      setError("Could not read cover image.");
    }
  }

  async function handleInlineImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(
        `Inline image is ${(file.size / 1024 / 1024).toFixed(
          2
        )} MB. Must be under 1 MB.`
      );
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const snippet = `\n![${file.name.replace(/\.[^.]+$/, "")}](${dataUrl})\n`;
      const el = textareaRef.current;
      if (el) {
        const start = el.selectionStart ?? content.length;
        const end = el.selectionEnd ?? content.length;
        const next = content.slice(0, start) + snippet + content.slice(end);
        setContent(next);
      } else {
        setContent((prev) => prev + snippet);
      }
      onToast("Image inserted into article!");
    } catch {
      setError("Could not insert image.");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const isEdit = Boolean(editingSlug);
      const endpoint = isEdit ? `/api/blog/${editingSlug}` : "/api/blog";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug || slugify(title),
          category,
          tags,
          date,
          description,
          coverImage: coverImage || null,
          content,
        }),
      });
      const data = (await res.json()) as { post?: BlogPost; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save blog post.");
        setSaving(false);
        return;
      }

      await onRefresh();
      onToast(
        isEdit
          ? `Updated "${data.post?.title}"`
          : `Published "${data.post?.title}"`
      );
      resetForm();
      setShowForm(false);
    } catch {
      setError("Network error while saving post.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(targetSlug: string, targetTitle: string) {
    if (!window.confirm(`Delete "${targetTitle}" permanently?`)) return;
    setDeletingSlug(targetSlug);
    try {
      const res = await fetch(`/api/blog/${targetSlug}`, { method: "DELETE" });
      if (res.ok) {
        if (editingSlug === targetSlug) {
          resetForm();
          setShowForm(false);
        }
        await onRefresh();
        onToast(`Deleted "${targetTitle}"`);
      }
    } finally {
      setDeletingSlug(null);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">
            Manage Blog Posts ({posts.length})
          </h2>
          <p className="text-xs text-[#64748B]">
            Create, edit, or delete articles in real time. Supports cover &amp;
            inline images under 1 MB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : startNewPost())}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" />
              Close Editor
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Write New Blog Post
            </>
          )}
        </button>
      </div>

      {/* Editor Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setShowForm(false)}
        >
        <form
          onSubmit={handleSubmit}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-2xl space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#BAE6FD] pb-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingSlug ? `Editing: ${editingSlug}` : "New Blog Article"}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {editingSlug && (
                <button
                  type="button"
                  onClick={startNewPost}
                  className="text-xs font-medium text-[#0284C7] hover:underline"
                >
                  Switch to New Post
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close editor"
                className="rounded-lg p-1 text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Post Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!editingSlug) setSlug(slugify(val));
                }}
                placeholder="e.g., 10 Mobile App Bugs Every QA Should Catch"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="10-mobile-app-bugs"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 font-mono text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Mobile QA, Android, iOS"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Publish Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Short Description (SEO Summary) *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A concise 1–2 line summary shown on the blog card..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {/* Cover Image Upload (< 1 MB) */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Cover Image (Optional, Max 1 MB)
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Upload PNG/JPG/WebP under 1 MB or paste an image URL.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#BAE6FD]"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Upload Cover (&lt;1MB)
                </button>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            {coverImage && (
              <div className="mt-3">
                <Image
                  src={coverImage}
                  alt="Cover preview"
                  width={480}
                  height={270}
                  unoptimized
                  className="max-h-44 w-auto rounded-lg border border-[#E2E8F0] object-contain"
                />
              </div>
            )}
          </div>

          {/* Markdown / MDX Content */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#0F172A]">
                Article Content (Markdown / MDX) *
              </label>
              <div>
                <input
                  ref={inlineImgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleInlineImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => inlineImgInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#FACC15] bg-[#FEFCE8] px-3 py-1 text-xs font-semibold text-[#713F12] hover:bg-[#FEF9C3]"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Insert Inline Image (&lt;1MB)
                </button>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`## Introduction\n\nWrite your SQA guide here in Markdown...\n\n\`\`\`javascript\n// Code snippets work automatically\n\`\`\``}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#334155] hover:text-[#0F172A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0369A1] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editingSlug ? "Update Blog Post" : "Publish Blog Post"}
            </button>
          </div>
        </form>
        </div>
      )}

      {/* Existing Posts List */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="divide-y divide-[#E2E8F0]">
          {posts.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              No blog posts yet. Click &quot;Write New Blog Post&quot; to
              publish your first article.
            </div>
          ) : (
            posts.map((post) => (
              <div
                key={post.slug}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center hover:bg-[#F8FAFC]"
              >
                <div className="flex items-start gap-4">
                  {post.coverImage ? (
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      width={80}
                      height={56}
                      unoptimized
                      className="h-14 w-20 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-[#BAE6FD] bg-[#E0F2FE]">
                      <FileText className="h-5 w-5 text-[#0369A1]" />
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0369A1]">
                        {post.category}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        {post.date} • {post.readingTime}
                      </span>
                    </div>
                    <h3 className="mt-1 font-bold text-[#0F172A]">
                      {post.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">
                      {post.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:border-[#0284C7] hover:text-[#0284C7]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </a>
                  <button
                    type="button"
                    disabled={loadingEdit}
                    onClick={() => startEditPost(post.slug)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#BAE6FD]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={deletingSlug === post.slug}
                    onClick={() => handleDelete(post.slug, post.title)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                  >
                    {deletingSlug === post.slug ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

