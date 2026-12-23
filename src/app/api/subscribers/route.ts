import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { addSubscriber, listSubscribers } from "@/lib/storage";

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
  try {
    const body = (await request.json()) as { email?: string; source?: string };
    const email = body.email?.trim() || "";
    const source = body.source?.trim() || "footer";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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
        message: result.alreadyExists
          ? "You're already subscribed to Bug to Release!"
          : "Welcome aboard! You're subscribed to Bug to Release.",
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

