import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { EBOOKS, SITE_CONFIG, type EbookItem } from "@/lib/config";

const DATA_DIR = path.join(process.cwd(), "data");
const EBOOKS_FILE = path.join(DATA_DIR, "ebooks.json");
const FREE_RESOURCES_FILE = path.join(DATA_DIR, "free-resources.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

export type FreeResourceCategory =
  | "Interview Prep"
  | "Checklists"
  | "API & DevTools"
  | "QA Guide";

export interface FreeResourceItem {
  id: string;
  title: string;
  subtitle: string;
  downloadUrl: string;
  fileName: string;
  category?: FreeResourceCategory;
  highlights?: string[];
  sortOrder?: number;
  isActive: boolean;
  createdAt: string;
}

export interface StoredFileMeta {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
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

const DEFAULT_FREE_RESOURCES: FreeResourceItem[] = [
  {
    id: "60-sqa-interview-qa-bangla-guide",
    title: "60+ SQA Interview Q&A (Bangla Guide)",
    subtitle:
      "৬০+ বাস্তবভিত্তিক SQA ইন্টারভিউ প্রশ্ন ও উত্তর (বাংলা গাইড) — Manual QA, STLC, Test Design, Bug Reporting, API, SQL ও Scenario-based প্রশ্নোত্তরসহ সম্পূর্ণ প্রস্তুতি।",
    downloadUrl: "/free/60-sqa-interview-qa-bangla-guide.pdf",
    fileName: "60-SQA-Interview-QA-Bangla-Guide-Bug-to-Release.pdf",
    category: "Interview Prep",
    highlights: [
      "60+ real SQA interview questions & clear Bangla answers",
      "Covers STLC, Test Design, Bug Reporting, API & SQL",
      "Scenario-based problem solving for job-ready confidence",
    ],
    sortOrder: 1,
    isActive: true,
    createdAt: "2026-12-28T17:20:00.000Z",
  },
  {
    id: "mobile-app-testing-checklist",
    title: SITE_CONFIG.leadMagnet.title,
    subtitle: SITE_CONFIG.leadMagnet.subtitle,
    downloadUrl: SITE_CONFIG.leadMagnet.downloadPath,
    fileName: "Mobile_App_Testing_Checklist.pdf",
    category: "Checklists",
    highlights: [
      "Pre-release Android & iOS edge cases & network states",
      "Call/notification interrupts, permissions & performance",
      "Production-ready Play Store & App Store sign-off checks",
    ],
    sortOrder: 2,
    isActive: true,
    createdAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "sqa-test-case-design-cheat-sheet",
    title: "SQA Test Case Design Cheat Sheet (EP, BVA & Decision Table)",
    subtitle:
      "Equivalence Partitioning (EP), Boundary Value Analysis (BVA) এবং Decision Table টেস্টিংয়ের বাস্তব ই-কমার্স উদাহরণ ও শর্টকাট চিট-শিট (৮ পাতার প্র্যাকটিক্যাল গাইড)।",
    downloadUrl: "/free/SQA-Test-Case-Design-Cheat-Sheet.pdf",
    fileName: "SQA-Test-Case-Design-Cheat-Sheet.pdf",
    category: "QA Guide",
    highlights: [
      "Equivalence Partitioning (EP) & 6-Point BVA Formula",
      "Real E-Commerce Decision Table Rules & Combo Strategy",
      "Quick Interview Matrix & ShopKori Lab Challenge",
    ],
    sortOrder: 3,
    isActive: true,
    createdAt: "2026-12-29T11:00:00.000Z",
  },
];

async function ensureLocalJson<T>(filePath: string, seed: T[]): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T[];
  } catch {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(seed, null, 2), "utf-8");
    } catch {
      // Read-only filesystem (e.g. Vercel without Supabase): fall back to seed in-memory
    }
    return seed;
  }
}

async function writeLocalJson<T>(filePath: string, data: T[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ---------- E-BOOKS ----------

interface SupabaseEbookRow {
  id: string;
  slug: string;
  series_label: string;
  title: string;
  subtitle: string;
  description: string;
  status: EbookItem["status"];
  badge: string;
  price_bdt: number;
  original_price_bdt?: number | null;
  price_usd: number;
  original_price_usd?: number | null;
  pages?: string | null;
  format: string;
  highlights: string[];
  chapters: EbookItem["chapters"];
  gumroad_url?: string | null;
  download_url?: string | null;
  drive_url?: string | null;
  pdf_url?: string | null;
  storage_path?: string | null;
  pdf_name?: string | null;
  cover_image?: string | null;
  sort_order?: number;
}

function rowToEbook(r: SupabaseEbookRow): EbookItem & { pdfName?: string } {
  return {
    id: r.id,
    slug: r.slug,
    seriesLabel: r.series_label,
    title: r.title,
    subtitle: r.subtitle,
    description: r.description,
    status: r.status,
    badge: r.badge,
    priceBdt: Number(r.price_bdt),
    originalPriceBdt: r.original_price_bdt ?? undefined,
    priceUsd: Number(r.price_usd),
    originalPriceUsd: r.original_price_usd ?? undefined,
    pages: r.pages ?? undefined,
    format: r.format,
    highlights: Array.isArray(r.highlights) ? r.highlights : [],
    chapters: Array.isArray(r.chapters) ? r.chapters : [],
    gumroadUrl: r.gumroad_url ?? undefined,
    downloadUrl: r.download_url ?? r.drive_url ?? r.pdf_url ?? undefined,
    storagePath: r.storage_path ?? undefined,
    pdfName: r.pdf_name ?? undefined,
    coverImage: r.cover_image ?? undefined,
  };
}

export async function getAllEbooksAsync(): Promise<
  Array<EbookItem & { pdfName?: string }>
> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("ebooks")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!error && data && data.length > 0) {
      return (data as SupabaseEbookRow[]).map(rowToEbook);
    }
  }
  return ensureLocalJson<EbookItem & { pdfName?: string }>(EBOOKS_FILE, EBOOKS);
}

/**
 * Public-safe ebook catalog without private paid PDF/Drive download URLs.
 */
export async function getPublicEbooksAsync(): Promise<EbookItem[]> {
  const ebooks = await getAllEbooksAsync();
  return ebooks.map((ebook) => {
    const { downloadUrl, storagePath, pdfName, ...rest } = ebook;
    void downloadUrl;
    void storagePath;
    void pdfName;
    return rest;
  });
}

export async function saveEbookAsync(
  input: EbookItem & { pdfName?: string },
  sortOrder = 99
): Promise<EbookItem & { pdfName?: string }> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("ebooks")
      .upsert(
        {
          id: input.id,
          slug: input.slug,
          series_label: input.seriesLabel,
          title: input.title,
          subtitle: input.subtitle,
          description: input.description,
          status: input.status,
          badge: input.badge,
          price_bdt: input.priceBdt,
          original_price_bdt: input.originalPriceBdt ?? null,
          price_usd: input.priceUsd,
          original_price_usd: input.originalPriceUsd ?? null,
          pages: input.pages ?? null,
          format: input.format,
          highlights: input.highlights,
          chapters: input.chapters,
          gumroad_url: input.gumroadUrl ?? null,
          download_url: input.downloadUrl ?? null,
          pdf_name: input.pdfName ?? null,
          cover_image: input.coverImage ?? null,
          sort_order: sortOrder,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return rowToEbook(data as SupabaseEbookRow);
  }

  const list = await ensureLocalJson<EbookItem & { pdfName?: string }>(
    EBOOKS_FILE,
    EBOOKS
  );
  const idx = list.findIndex((b) => b.id === input.id);
  if (idx >= 0) {
    list[idx] = input;
  } else {
    list.push(input);
  }
  await writeLocalJson(EBOOKS_FILE, list);
  return input;
}

export async function deleteEbookAsync(id: string): Promise<boolean> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { error } = await supabase.from("ebooks").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }
  const list = await ensureLocalJson<EbookItem & { pdfName?: string }>(
    EBOOKS_FILE,
    EBOOKS
  );
  const filtered = list.filter((b) => b.id !== id);
  await writeLocalJson(EBOOKS_FILE, filtered);
  return filtered.length !== list.length;
}

// ---------- FREE RESOURCES ----------

interface SupabaseFreeRow {
  id: string;
  title: string;
  subtitle: string;
  download_url: string;
  file_name: string;
  category?: string | null;
  highlights?: string[] | null;
  sort_order?: number | null;
  is_active: boolean;
  created_at: string;
}

function rowToFree(r: SupabaseFreeRow): FreeResourceItem {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle,
    downloadUrl: r.download_url,
    fileName: r.file_name,
    category: (r.category as FreeResourceCategory) ?? undefined,
    highlights: Array.isArray(r.highlights) ? r.highlights : undefined,
    sortOrder: typeof r.sort_order === "number" ? r.sort_order : undefined,
    isActive: r.is_active,
    createdAt: r.created_at,
  };
}

function sortFreeResources(items: FreeResourceItem[]): FreeResourceItem[] {
  return [...items].sort((a, b) => {
    const ao = a.sortOrder ?? 9999;
    const bo = b.sortOrder ?? 9999;
    if (ao !== bo) return ao - bo;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export async function getAllFreeResourcesAsync(): Promise<FreeResourceItem[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("free_resources")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data && data.length > 0) {
      return sortFreeResources((data as SupabaseFreeRow[]).map(rowToFree));
    }
  }
  const local = await ensureLocalJson<FreeResourceItem>(
    FREE_RESOURCES_FILE,
    DEFAULT_FREE_RESOURCES
  );
  return sortFreeResources(local);
}

export async function getActiveFreeResourceAsync(): Promise<FreeResourceItem> {
  const all = await getAllFreeResourcesAsync();
  return all.find((r) => r.isActive) ?? all[0] ?? DEFAULT_FREE_RESOURCES[0];
}

export async function saveFreeResourceAsync(
  input: Omit<FreeResourceItem, "createdAt"> & { createdAt?: string }
): Promise<FreeResourceItem> {
  const record: FreeResourceItem = {
    id: input.id,
    title: input.title,
    subtitle: input.subtitle,
    downloadUrl: input.downloadUrl,
    fileName: input.fileName,
    category: input.category,
    highlights: input.highlights,
    sortOrder: input.sortOrder,
    isActive: input.isActive,
    createdAt: input.createdAt || new Date().toISOString(),
  };

  const supabase = getSupabaseClient(true);
  if (supabase) {
    const fullRow = {
      id: record.id,
      title: record.title,
      subtitle: record.subtitle,
      download_url: record.downloadUrl,
      file_name: record.fileName,
      category: record.category ?? null,
      highlights: record.highlights ?? null,
      sort_order: record.sortOrder ?? 99,
      is_active: record.isActive,
      created_at: record.createdAt,
    };

    const { data, error } = await supabase
      .from("free_resources")
      .upsert(fullRow, { onConflict: "id" })
      .select()
      .single();

    if (!error && data) {
      return rowToFree(data as SupabaseFreeRow);
    }

    // Graceful fallback if optional columns aren't added yet
    const { data: baseData, error: baseError } = await supabase
      .from("free_resources")
      .upsert(
        {
          id: record.id,
          title: record.title,
          subtitle: record.subtitle,
          download_url: record.downloadUrl,
          file_name: record.fileName,
          is_active: record.isActive,
          created_at: record.createdAt,
        },
        { onConflict: "id" }
      )
      .select()
      .single();
    if (baseError) throw new Error(baseError.message);
    return rowToFree(baseData as SupabaseFreeRow);
  }

  const list = await ensureLocalJson<FreeResourceItem>(
    FREE_RESOURCES_FILE,
    DEFAULT_FREE_RESOURCES
  );
  const idx = list.findIndex((item) => item.id === record.id);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  await writeLocalJson(FREE_RESOURCES_FILE, list);
  return record;
}

export async function deleteFreeResourceAsync(id: string): Promise<boolean> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { error } = await supabase
      .from("free_resources")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }
  const list = await ensureLocalJson<FreeResourceItem>(
    FREE_RESOURCES_FILE,
    DEFAULT_FREE_RESOURCES
  );
  const filtered = list.filter((item) => item.id !== id);
  await writeLocalJson(FREE_RESOURCES_FILE, filtered);
  return filtered.length !== list.length;
}

// ---------- PDF FILE UPLOADS ----------

export async function saveUploadedPdfAsync(
  fileName: string,
  buffer: Buffer
): Promise<StoredFileMeta> {
  const id = crypto.randomUUID();
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_") || "document.pdf";
  const supabase = getSupabaseClient(true);

  if (supabase) {
    const { error } = await supabase.from("uploaded_files").insert({
      id,
      file_name: safeName,
      mime_type: "application/pdf",
      size_bytes: buffer.length,
      data_base64: buffer.toString("base64"),
    });
    if (error) throw new Error(error.message);
  } else {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOADS_DIR, `${id}.pdf`), buffer);
    await fs.writeFile(
      path.join(UPLOADS_DIR, `${id}.json`),
      JSON.stringify({ id, fileName: safeName, sizeBytes: buffer.length })
    );
  }

  return {
    id,
    fileName: safeName,
    mimeType: "application/pdf",
    sizeBytes: buffer.length,
    url: `/api/files/${id}`,
  };
}

export async function getUploadedPdfAsync(
  id: string
): Promise<{ buffer: Buffer; fileName: string } | null> {
  const cleanId = id.replace(/[^a-zA-Z0-9-]/g, "");
  if (!cleanId) return null;

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("uploaded_files")
      .select("file_name, data_base64")
      .eq("id", cleanId)
      .maybeSingle();
    if (!error && data) {
      return {
        fileName: (data as { file_name: string }).file_name,
        buffer: Buffer.from(
          (data as { data_base64: string }).data_base64,
          "base64"
        ),
      };
    }
  }

  try {
    const pdfPath = path.join(UPLOADS_DIR, `${cleanId}.pdf`);
    const metaPath = path.join(UPLOADS_DIR, `${cleanId}.json`);
    const buffer = await fs.readFile(pdfPath);
    let fileName = "document.pdf";
    try {
      const meta = JSON.parse(await fs.readFile(metaPath, "utf-8")) as {
        fileName?: string;
      };
      if (meta.fileName) fileName = meta.fileName;
    } catch {
      // ignore
    }
    return { buffer, fileName };
  } catch {
    return null;
  }
}

