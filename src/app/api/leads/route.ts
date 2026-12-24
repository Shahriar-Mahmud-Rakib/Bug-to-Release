import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { addLead, listLeads } from "@/lib/storage";
import { getActiveFreeResourceAsync } from "@/lib/catalog";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const leads = await listLeads();
    return NextResponse.json({ leads });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load leads" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`leads:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      resourceName?: string;
      website?: string;
    };

    const activeResource = await getActiveFreeResourceAsync();

    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        {
          downloadUrl: activeResource.downloadUrl,
          message: "Unlocked! Your checklist PDF is ready.",
        },
        { status: 200 }
      );
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const name = (body.name ?? "").trim().slice(0, 100);
    const resourceName =
      (body.resourceName ?? "").trim().slice(0, 160) || activeResource.title;

    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const lead = await addLead({
      name,
      email,
      resource_name: resourceName,
    });

    return NextResponse.json(
      {
        lead,
        downloadUrl: activeResource.downloadUrl,
        message: "Unlocked! Your checklist PDF is ready.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save lead" },
      { status: 500 }
    );
  }
}
