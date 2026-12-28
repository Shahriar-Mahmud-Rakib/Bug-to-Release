import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type PaymentMethod = "bKash" | "Rocket" | "Nagad";
export type OrderStatus = "pending" | "verified" | "rejected";

export interface EbookOrder {
  id: string;
  order_code?: string;
  name: string;
  email: string;
  whatsapp: string;
  book_id: string;
  book_slug?: string;
  book_title: string;
  amount_bdt: number;
  coupon_code?: string | null;
  discount_amount?: number;
  payment_method: PaymentMethod;
  transaction_id: string;
  status: OrderStatus;
  download_count?: number;
  created_at: string;
  verified_at?: string | null;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  created_at: string;
}

export interface ResourceLead {
  id: string;
  name?: string | null;
  email: string;
  resource_name: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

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

export function getStorageMode(): "supabase" | "local-json" {
  return getSupabaseClient() ? "supabase" : "local-json";
}

const SEED_ORDERS: EbookOrder[] = [
  {
    id: "ord-1001",
    name: "Tanvir Ahmed",
    email: "tanvir.qa@example.com",
    whatsapp: "+8801711223344",
    book_id: "book-1",
    book_title: "Practical Manual QA, API & DevTools Handbook",
    amount_bdt: 490,
    payment_method: "bKash",
    transaction_id: "BKH9X4M2P1",
    status: "verified",
    created_at: "2026-12-20T09:30:00.000Z",
    verified_at: "2026-12-20T10:15:00.000Z",
  },
  {
    id: "ord-1002",
    name: "Nusrat Jahan",
    email: "nusrat.sqa@example.com",
    whatsapp: "+8801819887766",
    book_id: "bundle",
    book_title: "Complete Full-Stack SQA Bundle",
    amount_bdt: 1240,
    payment_method: "Nagad",
    transaction_id: "NGD7K2L8Q9",
    status: "pending",
    created_at: "2026-12-22T14:10:00.000Z",
    verified_at: null,
  },
];

const SEED_SUBSCRIBERS: NewsletterSubscriber[] = [
  {
    id: "sub-1001",
    email: "farhan.tester@example.com",
    source: "footer",
    created_at: "2026-12-18T11:00:00.000Z",
  },
  {
    id: "sub-1002",
    email: "mehedi.ba@example.com",
    source: "blog-post",
    created_at: "2026-12-21T16:45:00.000Z",
  },
];

const SEED_LEADS: ResourceLead[] = [
  {
    id: "lead-1001",
    name: "Sadia Rahman",
    email: "sadia.qa@example.com",
    resource_name: "50+ Real-World QA & Chrome DevTools Checklist (PDF)",
    created_at: "2026-12-19T08:20:00.000Z",
  },
];

async function ensureLocalFile<T>(filePath: string, seed: T[]): Promise<T[]> {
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

async function writeLocalFile<T>(filePath: string, data: T[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ---------- ORDERS ----------

export async function listOrders(): Promise<EbookOrder[]> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("ebook_orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as EbookOrder[];
  }
  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  return orders.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

function generateOrderCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export async function createOrder(
  input: Omit<EbookOrder, "id" | "order_code" | "status" | "created_at" | "verified_at">
): Promise<EbookOrder> {
  const supabase = getSupabaseClient();
  const orderCode = generateOrderCode();
  const newOrder: EbookOrder = {
    id: crypto.randomUUID(),
    order_code: orderCode,
    ...input,
    status: "pending",
    created_at: new Date().toISOString(),
    verified_at: null,
  };

  if (supabase) {
    const basePayload = {
      name: newOrder.name,
      email: newOrder.email,
      whatsapp: newOrder.whatsapp,
      book_id: newOrder.book_id,
      book_title: newOrder.book_title,
      amount_bdt: newOrder.amount_bdt,
      payment_method: newOrder.payment_method,
      transaction_id: newOrder.transaction_id,
      status: "pending" as const,
    };

    for (let attempt = 0; attempt < 5; attempt++) {
      const code = attempt === 0 ? orderCode : generateOrderCode();
      const extendedPayload: Record<string, unknown> = {
        ...basePayload,
        order_code: code,
        ...(newOrder.book_slug ? { book_slug: newOrder.book_slug } : {}),
        ...(newOrder.coupon_code
          ? {
              coupon_code: newOrder.coupon_code,
              discount_amount: newOrder.discount_amount ?? 0,
            }
          : {}),
      };

      const { data, error } = await supabase
        .from("ebook_orders")
        .insert(extendedPayload)
        .select()
        .single();

      if (!error && data) {
        return data as EbookOrder;
      }

      // Collision on unique order_code -> retry with new 6-digit code
      if (error?.code === "23505" && error.message.includes("order_code")) {
        continue;
      }

      // Missing optional columns in older schema -> fallback to basePayload
      if (
        error &&
        (error.code === "PGRST204" ||
          error.message.includes("order_code") ||
          error.message.includes("book_slug") ||
          error.message.includes("coupon_code") ||
          error.message.includes("discount_amount"))
      ) {
        const retry = await supabase
          .from("ebook_orders")
          .insert(basePayload)
          .select()
          .single();
        if (retry.error) throw new Error(retry.error.message);
        return { ...(retry.data as EbookOrder), order_code: code };
      }

      if (error) throw new Error(error.message);
    }
    throw new Error("Could not generate unique order code. Please retry.");
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  orders.unshift(newOrder);
  await writeLocalFile(ORDERS_FILE, orders);
  return newOrder;
}

export async function findOrderForTracking(
  rawEmail: string,
  rawRef: string
): Promise<EbookOrder | null> {
  const email = rawEmail.trim().toLowerCase();
  const ref = rawRef.trim().replace(/^#/, "");
  if (!email || !ref) return null;

  const isSixDigitCode = /^\d{6}$/.test(ref);
  const supabase = getSupabaseClient(true);

  if (supabase) {
    let query = supabase
      .from("ebook_orders")
      .select("*")
      .eq("email", email);

    if (isSixDigitCode) {
      query = query.eq("order_code", ref);
    } else {
      query = query.eq("transaction_id", ref);
    }

    const { data, error } = await query
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      return data as EbookOrder;
    }

    // Fallback if order_code column not yet added and user searched by TrxID
    if (error && isSixDigitCode) {
      return null;
    }
    return null;
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  return (
    orders.find((o) => {
      if (o.email.toLowerCase() !== email) return false;
      if (isSixDigitCode) return o.order_code === ref;
      return o.transaction_id === ref;
    }) ?? null
  );
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<EbookOrder | null> {
  const verified_at = status === "verified" ? new Date().toISOString() : null;
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("ebook_orders")
      .update({ status, verified_at })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as EbookOrder;
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], status, verified_at };
  await writeLocalFile(ORDERS_FILE, orders);
  return orders[idx];
}

export async function findVerifiedOrderForDownload(
  idOrCode: string,
  rawEmail: string
): Promise<EbookOrder | null> {
  const cleanId = idOrCode.trim().replace(/^#/, "");
  const email = rawEmail.trim().toLowerCase();
  if (!cleanId || !email) return null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      cleanId
    );
  const isSixDigitCode = /^\d{6}$/.test(cleanId);

  const supabase = getSupabaseClient(true);
  if (supabase) {
    let query = supabase
      .from("ebook_orders")
      .select("*")
      .eq("email", email)
      .eq("status", "verified");

    if (isUuid) {
      query = query.eq("id", cleanId);
    } else if (isSixDigitCode) {
      query = query.eq("order_code", cleanId);
    } else {
      query = query.eq("transaction_id", cleanId);
    }

    const { data, error } = await query.limit(1).maybeSingle();
    if (!error && data) {
      return data as EbookOrder;
    }
    if (error && error.code === "42501") {
      const pubClient = getSupabaseClient(false);
      if (pubClient) {
        let pubQuery = pubClient
          .from("ebook_orders")
          .select("*")
          .eq("email", email)
          .eq("status", "verified");
        if (isUuid) pubQuery = pubQuery.eq("id", cleanId);
        else if (isSixDigitCode) pubQuery = pubQuery.eq("order_code", cleanId);
        else pubQuery = pubQuery.eq("transaction_id", cleanId);
        const { data: pubData } = await pubQuery.limit(1).maybeSingle();
        if (pubData) return pubData as EbookOrder;
      }
    }
    return null;
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  return (
    orders.find((o) => {
      if (o.email.toLowerCase() !== email || o.status !== "verified") {
        return false;
      }
      return (
        o.id === cleanId ||
        o.order_code === cleanId ||
        o.transaction_id === cleanId
      );
    }) ?? null
  );
}

export async function incrementOrderDownloadCount(
  id: string,
  nextCount: number
): Promise<void> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    await supabase
      .from("ebook_orders")
      .update({ download_count: nextCount })
      .eq("id", id);
    return;
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx !== -1) {
    orders[idx] = { ...orders[idx], download_count: nextCount };
    await writeLocalFile(ORDERS_FILE, orders);
  }
}

export async function resetOrderDownloadCount(
  id: string
): Promise<EbookOrder | null> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("ebook_orders")
      .update({ download_count: 0 })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as EbookOrder;
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], download_count: 0 };
  await writeLocalFile(ORDERS_FILE, orders);
  return orders[idx];
}

export async function deleteOrder(id: string): Promise<boolean> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { error } = await supabase.from("ebook_orders").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  const orders = await ensureLocalFile<EbookOrder>(ORDERS_FILE, SEED_ORDERS);
  const next = orders.filter((o) => o.id !== id);
  if (next.length === orders.length) return false;
  await writeLocalFile(ORDERS_FILE, next);
  return true;
}

// ---------- SUBSCRIBERS ----------

export async function listSubscribers(): Promise<NewsletterSubscriber[]> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as NewsletterSubscriber[];
  }
  const subs = await ensureLocalFile<NewsletterSubscriber>(
    SUBSCRIBERS_FILE,
    SEED_SUBSCRIBERS
  );
  return subs.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function addSubscriber(
  email: string,
  source = "footer"
): Promise<{ subscriber: NewsletterSubscriber; alreadyExists: boolean }> {
  const normalized = email.trim().toLowerCase();
  const supabase = getSupabaseClient(true);

  if (supabase) {
    const { data: existing } = await supabase
      .from("newsletter_subscribers")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();

    if (existing) {
      return {
        subscriber: existing as NewsletterSubscriber,
        alreadyExists: true,
      };
    }

    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: normalized, source })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      subscriber: data as NewsletterSubscriber,
      alreadyExists: false,
    };
  }

  const subs = await ensureLocalFile<NewsletterSubscriber>(
    SUBSCRIBERS_FILE,
    SEED_SUBSCRIBERS
  );
  const existing = subs.find((s) => s.email.toLowerCase() === normalized);
  if (existing) {
    return { subscriber: existing, alreadyExists: true };
  }
  const created: NewsletterSubscriber = {
    id: crypto.randomUUID(),
    email: normalized,
    source,
    created_at: new Date().toISOString(),
  };
  subs.unshift(created);
  await writeLocalFile(SUBSCRIBERS_FILE, subs);
  return { subscriber: created, alreadyExists: false };
}

export async function deleteSubscriber(id: string): Promise<boolean> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  const subs = await ensureLocalFile<NewsletterSubscriber>(
    SUBSCRIBERS_FILE,
    SEED_SUBSCRIBERS
  );
  const next = subs.filter((s) => s.id !== id);
  if (next.length === subs.length) return false;
  await writeLocalFile(SUBSCRIBERS_FILE, next);
  return true;
}

// ---------- LEADS ----------

export async function listLeads(): Promise<ResourceLead[]> {
  const supabase = getSupabaseClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("resource_leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as ResourceLead[];
  }
  const leads = await ensureLocalFile<ResourceLead>(LEADS_FILE, SEED_LEADS);
  return leads.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function addLead(input: {
  name?: string;
  email: string;
  resource_name: string;
}): Promise<ResourceLead> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("resource_leads")
      .insert({
        name: input.name?.trim() || null,
        email: normalizedEmail,
        resource_name: input.resource_name,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ResourceLead;
  }

  const leads = await ensureLocalFile<ResourceLead>(LEADS_FILE, SEED_LEADS);
  const created: ResourceLead = {
    id: crypto.randomUUID(),
    name: input.name?.trim() || null,
    email: normalizedEmail,
    resource_name: input.resource_name,
    created_at: new Date().toISOString(),
  };
  leads.unshift(created);
  await writeLocalFile(LEADS_FILE, leads);
  return created;
}

