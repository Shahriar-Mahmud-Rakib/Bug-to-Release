import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type DiscountType = "flat" | "percent";

export interface CouponItem {
  id: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  max_uses: number | null;
  used_count: number;
  expires_at?: string | null;
  is_active: boolean;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const COUPONS_FILE = path.join(DATA_DIR, "coupons.json");

const SEED_COUPONS: CouponItem[] = [
  {
    id: "cpn-launch50",
    code: "LAUNCH50",
    discount_type: "flat",
    discount_value: 50,
    max_uses: 200,
    used_count: 0,
    is_active: true,
    created_at: "2026-12-24T00:00:00.000Z",
  },
];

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

async function readLocalCoupons(): Promise<CouponItem[]> {
  try {
    const raw = await fs.readFile(COUPONS_FILE, "utf-8");
    return JSON.parse(raw) as CouponItem[];
  } catch {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(
        COUPONS_FILE,
        JSON.stringify(SEED_COUPONS, null, 2),
        "utf-8"
      );
    } catch {
      // Read-only filesystem fallback
    }
    return SEED_COUPONS;
  }
}

async function writeLocalCoupons(coupons: CouponItem[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(COUPONS_FILE, JSON.stringify(coupons, null, 2), "utf-8");
}

export async function listCoupons(): Promise<CouponItem[]> {
  const sb = getSupabaseClient(true);
  if (sb) {
    const { data, error } = await sb
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data as CouponItem[];
    }
  }
  const local = await readLocalCoupons();
  return [...local].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function createCoupon(input: {
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  max_uses?: number | null;
  expires_at?: string | null;
}): Promise<CouponItem> {
  const normalizedCode = input.code.trim().toUpperCase();
  const sb = getSupabaseClient(true);
  if (sb) {
    const { data, error } = await sb
      .from("coupons")
      .insert([
        {
          code: normalizedCode,
          discount_type: input.discount_type,
          discount_value: input.discount_value,
          max_uses: input.max_uses ?? null,
          expires_at: input.expires_at ?? null,
          used_count: 0,
          is_active: true,
        },
      ])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CouponItem;
  }

  const local = await readLocalCoupons();
  if (local.some((c) => c.code.toUpperCase() === normalizedCode)) {
    throw new Error("Coupon code already exists.");
  }
  const item: CouponItem = {
    id: `cpn-${crypto.randomUUID().slice(0, 8)}`,
    code: normalizedCode,
    discount_type: input.discount_type,
    discount_value: input.discount_value,
    max_uses: input.max_uses ?? null,
    expires_at: input.expires_at ?? null,
    used_count: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  };
  local.unshift(item);
  await writeLocalCoupons(local);
  return item;
}

export async function toggleCouponStatus(
  id: string,
  isActive: boolean
): Promise<CouponItem> {
  const sb = getSupabaseClient(true);
  if (sb) {
    const { data, error } = await sb
      .from("coupons")
      .update({ is_active: isActive })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CouponItem;
  }

  const local = await readLocalCoupons();
  const idx = local.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Coupon not found.");
  local[idx] = { ...local[idx], is_active: isActive };
  await writeLocalCoupons(local);
  return local[idx];
}

export async function deleteCoupon(id: string): Promise<void> {
  const sb = getSupabaseClient(true);
  if (sb) {
    const { error } = await sb.from("coupons").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const local = await readLocalCoupons();
  const next = local.filter((c) => c.id !== id);
  await writeLocalCoupons(next);
}

export async function validateCouponForAmount(
  rawCode: string,
  baseAmountBdt: number
): Promise<{
  valid: boolean;
  error?: string;
  coupon?: CouponItem;
  discountAmount: number;
  finalAmount: number;
}> {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      error: "Please enter a promo code.",
      discountAmount: 0,
      finalAmount: baseAmountBdt,
    };
  }

  const sb = getSupabaseClient(true);
  let coupon: CouponItem | undefined;

  if (sb) {
    const { data, error } = await sb
      .from("coupons")
      .select("*")
      .eq("code", code)
      .maybeSingle();
    if (!error && data) {
      coupon = data as CouponItem;
    }
  } else {
    const local = await readLocalCoupons();
    coupon = local.find((c) => c.code.toUpperCase() === code);
  }

  if (!coupon) {
    return {
      valid: false,
      error: "Invalid promo code.",
      discountAmount: 0,
      finalAmount: baseAmountBdt,
    };
  }

  if (!coupon.is_active) {
    return {
      valid: false,
      error: "This promo code is no longer active.",
      discountAmount: 0,
      finalAmount: baseAmountBdt,
    };
  }

  if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now()) {
    return {
      valid: false,
      error: "This promo code has expired.",
      discountAmount: 0,
      finalAmount: baseAmountBdt,
    };
  }

  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    return {
      valid: false,
      error: "This promo code has reached its usage limit.",
      discountAmount: 0,
      finalAmount: baseAmountBdt,
    };
  }

  let discountAmount = 0;
  if (coupon.discount_type === "flat") {
    discountAmount = Math.min(baseAmountBdt, Math.max(0, coupon.discount_value));
  } else {
    discountAmount = Math.min(
      baseAmountBdt,
      Math.round((baseAmountBdt * coupon.discount_value) / 100)
    );
  }

  const finalAmount = Math.max(0, baseAmountBdt - discountAmount);

  return {
    valid: true,
    coupon,
    discountAmount,
    finalAmount,
  };
}

export async function incrementCouponUsage(code: string): Promise<void> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;

  const sb = getSupabaseClient(true);
  if (sb) {
    const { data } = await sb
      .from("coupons")
      .select("id, used_count")
      .eq("code", normalized)
      .maybeSingle();
    if (data) {
      await sb
        .from("coupons")
        .update({ used_count: (data.used_count ?? 0) + 1 })
        .eq("id", data.id);
    }
    return;
  }

  const local = await readLocalCoupons();
  const idx = local.findIndex((c) => c.code.toUpperCase() === normalized);
  if (idx !== -1) {
    local[idx] = { ...local[idx], used_count: local[idx].used_count + 1 };
    await writeLocalCoupons(local);
  }
}

