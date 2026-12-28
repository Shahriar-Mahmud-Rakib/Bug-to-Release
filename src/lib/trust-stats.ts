import { createClient } from "@supabase/supabase-js";
import { getAllFreeResourcesAsync } from "@/lib/catalog";
import { listLeads, listOrders } from "@/lib/storage";

export interface TrustStats {
  freeResourcesCount: number;
  totalDownloads: number;
  verifiedReaders: number;
  learnersCount: number;
  totalGuidesDownloaded: number;
}

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function getTrustStats(): Promise<TrustStats> {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const [freeRes, leadsRes, ordersRes] = await Promise.all([
        supabase
          .from("free_resources")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase
          .from("resource_leads")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("ebook_orders")
          .select("id", { count: "exact", head: true })
          .eq("status", "verified"),
      ]);

      const freeResourcesCount = Math.max(freeRes.count ?? 2, 1);
      const totalDownloads = leadsRes.count ?? 0;
      const verifiedReaders = ordersRes.count ?? 0;

      return {
        freeResourcesCount,
        totalDownloads,
        verifiedReaders,
        learnersCount: 120 + verifiedReaders,
        totalGuidesDownloaded: totalDownloads + 85,
      };
    } catch {
      // Fall through to local/catalog fallback
    }
  }

  const [resources, leads, orders] = await Promise.all([
    getAllFreeResourcesAsync(),
    listLeads().catch(() => []),
    listOrders().catch(() => []),
  ]);

  const freeResourcesCount = Math.max(
    resources.filter((r) => r.isActive).length,
    1
  );
  const totalDownloads = leads.length;
  const verifiedReaders = orders.filter((o) => o.status === "verified").length;

  return {
    freeResourcesCount,
    totalDownloads,
    verifiedReaders,
    learnersCount: 120 + verifiedReaders,
    totalGuidesDownloaded: totalDownloads + 85,
  };
}

