import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSaleEventAsync, saveSaleEventAsync } from "@/lib/sale-events";

export async function GET() {
  try {
    const saleEvent = await getSaleEventAsync();
    return NextResponse.json({ saleEvent });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load sale event",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      is_active?: boolean;
      title?: string;
      banner_message?: string;
      ends_at?: string;
      event_price_bdt?: number | null;
    };

    const endsAt = body.ends_at ? new Date(body.ends_at) : null;
    if (!endsAt || Number.isNaN(endsAt.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid end date & time." },
        { status: 400 }
      );
    }

    const saleEvent = await saveSaleEventAsync({
      is_active: Boolean(body.is_active),
      title: body.title?.trim() || "Launch Super Sale",
      banner_message: body.banner_message?.trim() || "",
      ends_at: endsAt.toISOString(),
      event_price_bdt:
        body.event_price_bdt !== null &&
        body.event_price_bdt !== undefined &&
        Number(body.event_price_bdt) > 0
          ? Number(body.event_price_bdt)
          : null,
    });

    revalidatePath("/");
    revalidatePath("/ebooks");
    return NextResponse.json({ saleEvent });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save sale event",
      },
      { status: 500 }
    );
  }
}

