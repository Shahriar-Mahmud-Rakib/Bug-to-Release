import fs from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface SaleEventConfig {
  id: string;
  is_active: boolean;
  title: string;
  banner_message: string;
  ends_at: string;
  event_price_bdt: number | null;
  updated_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const SALE_EVENT_FILE = path.join(DATA_DIR, "sale-event.json");

const DEFAULT_SALE_EVENT: SaleEventConfig = {
  id: "active-sale",
  is_active: false,
  title: "7-Day Launch Super Sale",
  banner_message: "Limited-time launch pricing on Book 01 + bonus QA templates!",
  ends_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  event_price_bdt: null,
  updated_at: "2026-12-24T00:00:00.000Z",
};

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

export async function getSaleEventAsync(): Promise<SaleEventConfig> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from("sale_events")
      .select("*")
      .eq("id", "active-sale")
      .maybeSingle();
    if (!error && data) {
      return data as SaleEventConfig;
    }
  }

  try {
    const raw = await fs.readFile(SALE_EVENT_FILE, "utf-8");
    return JSON.parse(raw) as SaleEventConfig;
  } catch {
    return DEFAULT_SALE_EVENT;
  }
}

export async function saveSaleEventAsync(
  input: Omit<SaleEventConfig, "id" | "updated_at">
): Promise<SaleEventConfig> {
  const payload: SaleEventConfig = {
    id: "active-sale",
    is_active: Boolean(input.is_active),
    title: input.title.trim() || "Launch Super Sale",
    banner_message: input.banner_message.trim() || "",
    ends_at: input.ends_at,
    event_price_bdt:
      input.event_price_bdt && input.event_price_bdt > 0
        ? Math.round(input.event_price_bdt)
        : null,
    updated_at: new Date().toISOString(),
  };

  const sb = getSupabaseClient(true);
  if (sb) {
    const { data, error } = await sb
      .from("sale_events")
      .upsert(payload, { onConflict: "id" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SaleEventConfig;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SALE_EVENT_FILE, JSON.stringify(payload, null, 2), "utf-8");
  return payload;
}

