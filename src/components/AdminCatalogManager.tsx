"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Edit3,
  FileUp,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { EbookItem } from "@/lib/config";
import type { FreeResourceCategory, FreeResourceItem } from "@/lib/catalog";

type EbookWithPdf = EbookItem & { pdfName?: string };

interface AdminEbooksManagerProps {
  ebooks: EbookWithPdf[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminEbooksManager({
  ebooks,
  onRefresh,
  onToast,
}: AdminEbooksManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [seriesLabel, setSeriesLabel] = useState("SQA Playbook");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<EbookItem["status"]>("available");
  const [badge, setBadge] = useState("Available Now");
  const [priceBdt, setPriceBdt] = useState("199");
  const [originalPriceBdt, setOriginalPriceBdt] = useState("490");
  const [priceUsd, setPriceUsd] = useState("9.99");
  const [pages, setPages] = useState("180+ Pages");
  const [format, setFormat] = useState("PDF + Templates");
  const [gumroadUrl, setGumroadUrl] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [coverImage, setCoverImage] = useState("");

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const pdfInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setEditingId(null);
    setSeriesLabel("SQA Playbook");
    setTitle("");
    setSubtitle("");
    setDescription("");
    setStatus("available");
    setBadge("Available Now");
    setPriceBdt("199");
    setOriginalPriceBdt("490");
    setPriceUsd("9.99");
    setPages("180+ Pages");
    setFormat("PDF + Templates");
    setGumroadUrl("");
    setHighlightsText("");
    setDownloadUrl("");
    setPdfName("");
    setCoverImage("");
    setError("");
  }

  function startEdit(book: EbookWithPdf) {
    setEditingId(book.id);
    setSeriesLabel(book.seriesLabel);
    setTitle(book.title);
    setSubtitle(book.subtitle);
    setDescription(book.description);
    setStatus(book.status);
    setBadge(book.badge);
    setPriceBdt(String(book.priceBdt));
    setOriginalPriceBdt(
      book.originalPriceBdt ? String(book.originalPriceBdt) : ""
    );
    setPriceUsd(String(book.priceUsd));
    setPages(book.pages || "");
    setFormat(book.format);
    setGumroadUrl(book.gumroadUrl || "");
    setHighlightsText((book.highlights || []).join("\n"));
    setDownloadUrl(book.downloadUrl || "");
    setPdfName(book.pdfName || "");
    setCoverImage(book.coverImage || "");
    setError("");
    setShowForm(true);
  }

  async function handlePdfUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploadingPdf(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        file?: { url: string; fileName: string };
        error?: string;
      };
      if (!res.ok || !data.file) {
        setError(data.error || "PDF upload failed.");
        return;
      }
      setDownloadUrl(data.file.url);
      setPdfName(data.file.fileName);
      onToast(`Uploaded ${data.file.fileName}`);
    } catch {
      setError("Network error uploading PDF.");
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploadingCover(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        file?: { url: string; fileName: string };
        error?: string;
      };
      if (!res.ok || !data.file) {
        setError(data.error || "Cover upload failed.");
        return;
      }
      setCoverImage(data.file.url);
      onToast(`Uploaded cover ${data.file.fileName}`);
    } catch {
      setError("Network error uploading cover.");
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const isEdit = Boolean(editingId);
      const endpoint = isEdit ? `/api/ebooks/${editingId}` : "/api/ebooks";
      const method = isEdit ? "PUT" : "POST";

      const highlights = highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const existingBook = isEdit
        ? ebooks.find((b) => b.id === editingId)
        : undefined;

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          seriesLabel,
          title,
          subtitle,
          description: description || subtitle,
          status,
          badge,
          priceBdt: Number(priceBdt) || 199,
          originalPriceBdt: originalPriceBdt
            ? Number(originalPriceBdt)
            : undefined,
          priceUsd: Number(priceUsd) || 9.99,
          pages,
          format,
          gumroadUrl: gumroadUrl || undefined,
          highlights,
          chapters: existingBook?.chapters || [],
          downloadUrl: downloadUrl || undefined,
          pdfName: pdfName || undefined,
          coverImage: coverImage || undefined,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save e-book.");
        setSaving(false);
        return;
      }

      await onRefresh();
      onToast(isEdit ? `Updated "${title}"` : `Added "${title}"`);
      resetForm();
      setShowForm(false);
    } catch {
      setError("Network error saving e-book.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(book: EbookWithPdf) {
    if (!window.confirm(`Delete e-book "${book.title}"?`)) return;
    setDeletingId(book.id);
    try {
      const res = await fetch(`/api/ebooks/${book.id}`, { method: "DELETE" });
      if (res.ok) {
        await onRefresh();
        onToast(`Deleted "${book.title}"`);
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">
            Manage E-Books ({ebooks.length})
          </h2>
          <p className="text-xs text-[#64748B]">
            Add, edit, upload PDFs, update prices, or delete e-books in real
            time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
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
              Add New E-Book
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setShowForm(false)}
        >
        <form
          onSubmit={handleSubmit}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#BAE6FD] pb-3">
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
                {editingId ? `Editing E-Book: ${title}` : "Add New E-Book"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close modal"
              className="rounded-lg p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Practical Manual QA Handbook"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Series Label
              </label>
              <input
                type="text"
                value={seriesLabel}
                onChange={(e) => setSeriesLabel(e.target.value)}
                placeholder="Book 01 • Core Foundation"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Subtitle *
            </label>
            <input
              type="text"
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short punchy subtitle..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Full Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as EbookItem["status"])
                }
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              >
                <option value="available">Available Now</option>
                <option value="upcoming">Upcoming</option>
                <option value="bundle">Bundle</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Badge Text
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Price (BDT)
              </label>
              <input
                type="number"
                required
                value={priceBdt}
                onChange={(e) => setPriceBdt(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Original Price (BDT)
              </label>
              <input
                type="number"
                value={originalPriceBdt}
                onChange={(e) => setOriginalPriceBdt(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Price (USD)
              </label>
              <input
                type="number"
                step="0.01"
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Pages
              </label>
              <input
                type="text"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Format
              </label>
              <input
                type="text"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={"Feature 1\nFeature 2\nFeature 3"}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {/* 3D Cover Image Upload */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  3D Book Cover Image (PNG / JPG / WebP)
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {coverImage
                    ? `Cover set: ${coverImage}`
                    : "Upload a cover image or paste a URL to render inside the 3D mockup."}
                </p>
              </div>
              <div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#FACC15] bg-[#FEFCE8] px-3 py-1.5 text-xs font-semibold text-[#713F12] hover:bg-[#FEF9C3]"
                >
                  {uploadingCover ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileUp className="h-3.5 w-3.5" />
                  )}
                  Upload Cover
                </button>
              </div>
            </div>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://... or /api/files/..."
              className="mt-3 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {/* PDF Upload */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  E-Book PDF File (Max 10 MB)
                </p>
                <p className="text-[11px] text-[#64748B]">
                  {pdfName || downloadUrl
                    ? `Attached: ${pdfName || downloadUrl}`
                    : "Upload the e-book PDF or paste a download URL below."}
                </p>
              </div>
              <div>
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPdf}
                  onClick={() => pdfInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#BAE6FD]"
                >
                  {uploadingPdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileUp className="h-3.5 w-3.5" />
                  )}
                  Upload PDF
                </button>
              </div>
            </div>
            <input
              type="text"
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              placeholder="/api/files/... or external PDF link"
              className="mt-3 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editingId ? "Update E-Book" : "Save E-Book"}
            </button>
          </div>
        </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="divide-y divide-[#E2E8F0]">
          {ebooks.map((book) => (
            <div
              key={book.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center hover:bg-[#F8FAFC]"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FACC15] bg-[#FEFCE8]">
                  <BookOpen className="h-5 w-5 text-[#713F12]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0369A1]">
                      {book.status.toUpperCase()}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#15803D]">
                      ৳{book.priceBdt} / ${Number(book.priceUsd).toFixed(2)}
                    </span>
                    {book.downloadUrl && (
                      <span className="rounded bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#15803D]">
                        PDF Attached
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-bold text-[#0F172A]">{book.title}</h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">
                    {book.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(book)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#BAE6FD]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deletingId === book.id}
                  onClick={() => handleDelete(book)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                >
                  {deletingId === book.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AdminFreeResourcesManagerProps {
  resources: FreeResourceItem[];
  downloadCounts?: Record<string, number>;
  totalDownloads?: number;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminFreeResourcesManager({
  resources,
  downloadCounts = {},
  totalDownloads = 0,
  onRefresh,
  onToast,
}: AdminFreeResourcesManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<FreeResourceCategory>("Interview Prep");
  const [subtitle, setSubtitle] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [fileName, setFileName] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const pdfInputRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory("Interview Prep");
    setSubtitle("");
    setHighlightsText("");
    setFileName("");
    setDownloadUrl("");
    setIsActive(true);
    setError("");
  }

  function startEdit(resItem: FreeResourceItem) {
    setEditingId(resItem.id);
    setTitle(resItem.title);
    setCategory(resItem.category || "Checklists");
    setSubtitle(resItem.subtitle);
    setHighlightsText((resItem.highlights || []).join("\n"));
    setFileName(resItem.fileName);
    setDownloadUrl(resItem.downloadUrl);
    setIsActive(resItem.isActive);
    setError("");
    setShowForm(true);
  }

  async function handlePdfUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploadingPdf(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        file?: { url: string; fileName: string };
        error?: string;
      };
      if (!res.ok || !data.file) {
        setError(data.error || "PDF upload failed.");
        return;
      }
      setDownloadUrl(data.file.url);
      if (!fileName) setFileName(data.file.fileName);
      onToast(`Uploaded ${data.file.fileName}`);
    } catch {
      setError("Network error uploading PDF.");
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const isEdit = Boolean(editingId);
      const endpoint = isEdit
        ? `/api/free-resources/${editingId}`
        : "/api/free-resources";
      const method = isEdit ? "PUT" : "POST";

      const parsedHighlights = highlightsText
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3);

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          subtitle,
          highlights: parsedHighlights.length > 0 ? parsedHighlights : undefined,
          fileName: fileName || "checklist.pdf",
          downloadUrl,
          isActive,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save free PDF.");
        setSaving(false);
        return;
      }

      await onRefresh();
      onToast(isEdit ? `Updated "${title}"` : `Added "${title}"`);
      resetForm();
      setShowForm(false);
    } catch {
      setError("Network error saving free PDF.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(item: FreeResourceItem) {
    setTogglingId(item.id);
    try {
      const res = await fetch(`/api/free-resources/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          category: item.category,
          subtitle: item.subtitle,
          highlights: item.highlights,
          sortOrder: item.sortOrder,
          fileName: item.fileName,
          downloadUrl: item.downloadUrl,
          isActive: !item.isActive,
        }),
      });
      if (res.ok) {
        await onRefresh();
        onToast(
          !item.isActive
            ? `Activated "${item.title}"`
            : `Paused "${item.title}"`
        );
      }
    } finally {
      setTogglingId(null);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= resources.length) return;
    const current = resources[index];
    const swapWith = resources[targetIdx];
    setTogglingId(current.id);
    try {
      await Promise.all([
        fetch(`/api/free-resources/${current.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...current,
            sortOrder: targetIdx + 1,
          }),
        }),
        fetch(`/api/free-resources/${swapWith.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...swapWith,
            sortOrder: index + 1,
          }),
        }),
      ]);
      await onRefresh();
      onToast("Updated Free Vault order.");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(item: FreeResourceItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/free-resources/${item.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await onRefresh();
        onToast(`Deleted "${item.title}"`);
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">
            Manage Free QA Vault PDFs ({resources.length})
          </h2>
          <p className="text-xs text-[#64748B]">
            Upload, edit, or switch the active Free PDF shown in the Free QA
            Vault section on the homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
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
              Upload New Free PDF
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setShowForm(false)}
        >
        <form
          onSubmit={handleSubmit}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#FDE047] pb-3">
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
                {editingId ? `Editing: ${title}` : "Add / Upload Free Vault PDF"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close modal"
              className="rounded-lg p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mobile App Testing Checklist (PDF)"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as FreeResourceCategory)
                }
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              >
                <option value="Interview Prep">Interview Prep</option>
                <option value="Checklists">Checklists</option>
                <option value="API & DevTools">API &amp; DevTools</option>
                <option value="QA Guide">QA Guide</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Display File Name *
              </label>
              <input
                type="text"
                required
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Mobile_App_Testing_Checklist.pdf"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Subtitle / Description *
            </label>
            <textarea
              rows={2}
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short description shown on the Free QA Vault card..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Key Highlights (Optional — up to 3, newline or comma separated)
            </label>
            <textarea
              rows={2}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={"60+ real SQA interview questions\nSTLC, EP/BVA & Bug Reporting\nAPI & SQL scenario answers"}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {/* PDF Upload */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Upload PDF File (Max 10 MB) *
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Upload a .pdf file or paste a direct URL below.
                </p>
              </div>
              <div>
                <input
                  ref={pdfInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPdf}
                  onClick={() => pdfInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#BAE6FD]"
                >
                  {uploadingPdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileUp className="h-3.5 w-3.5" />
                  )}
                  Choose PDF
                </button>
              </div>
            </div>
            <input
              type="text"
              required
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              placeholder="/api/files/... or /free/mobile-app-testing-checklist.pdf"
              className="mt-3 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#0284C7]"
            />
            Active in Free QA Vault (Homepage Carousel &amp; /free-vault)
          </label>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {editingId ? "Update Free PDF" : "Save Free PDF"}
            </button>
          </div>
        </form>
        </div>
      )}

      <div className="rounded-2xl border border-[#BAE6FD] bg-gradient-to-r from-[#F0F9FF] to-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
            Total Free PDF Downloads
          </p>
          <p className="mt-0.5 font-mono text-2xl font-extrabold text-[#0F172A]">
            📥 {totalDownloads}
          </p>
        </div>
        <span className="rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1 font-mono text-xs font-bold text-[#15803D]">
          {resources.filter((r) => r.isActive).length} Active PDFs
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="divide-y divide-[#E2E8F0]">
          {resources.map((resItem, idx) => (
            <div
              key={resItem.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center hover:bg-[#F8FAFC]"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#86EFAC] bg-[#DCFCE7]">
                  <Sparkles className="h-5 w-5 text-[#15803D]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        resItem.isActive
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {resItem.isActive ? "ACTIVE" : "PAUSED"}
                    </span>
                    {resItem.category && (
                      <span className="rounded bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#4338CA]">
                        {resItem.category}
                      </span>
                    )}
                    <span className="rounded bg-[#E0F2FE] px-2 py-0.5 font-mono text-[10px] font-medium text-[#0369A1]">
                      {resItem.fileName}
                    </span>
                    <span className="whitespace-nowrap rounded bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                      📥 {downloadCounts[resItem.id] ?? 0}{" "}
                      {(downloadCounts[resItem.id] ?? 0) === 1
                        ? "Download"
                        : "Downloads"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-bold text-[#0F172A]">
                    {resItem.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">
                    {resItem.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0 || togglingId === resItem.id}
                  onClick={() => handleMove(idx, -1)}
                  title="Move Up"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#334155] hover:border-[#0284C7] disabled:opacity-40"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={
                    idx === resources.length - 1 || togglingId === resItem.id
                  }
                  onClick={() => handleMove(idx, 1)}
                  title="Move Down"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-[#334155] hover:border-[#0284C7] disabled:opacity-40"
                >
                  ↓
                </button>
                <button
                  type="button"
                  disabled={togglingId === resItem.id}
                  onClick={() => handleToggleActive(resItem)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    resItem.isActive
                      ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  {resItem.isActive ? "Pause" : "Activate"}
                </button>
                <a
                  href={resItem.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  Open PDF
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(resItem)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#BAE6FD]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deletingId === resItem.id}
                  onClick={() => handleDelete(resItem)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                >
                  {deletingId === resItem.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

