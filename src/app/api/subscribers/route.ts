import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { addSubscriber, deleteSubscriber, listSubscribers } from "@/lib/storage";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const subscribers = await listSubscribers();
    return NextResponse.json({ subscribers });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load subscribers",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`subscribe:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      source?: string;
      website?: string;
    };

    // Honeypot check: silently accept bots without writing to DB
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        { message: "Subscribed! Welcome to Bug to Release." },
        { status: 200 }
      );
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const source = (body.source ?? "footer").trim().slice(0, 64) || "footer";

    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const result = await addSubscriber(email, source);
    return NextResponse.json(
      {
        subscriber: result.subscriber,
        alreadyExists: result.alreadyExists,
        message: "Subscribed! Welcome to Bug to Release.",
      },
      { status: result.alreadyExists ? 200 : 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Subscription failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Subscriber id is required." },
        { status: 400 }
      );
    }
    const deleted = await deleteSubscriber(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Subscriber not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete subscriber",
      },
      { status: 500 }
    );
  }
}
