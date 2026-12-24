import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createCoupon,
  deleteCoupon,
  listCoupons,
  toggleCouponStatus,
  type DiscountType,
} from "@/lib/coupons";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const coupons = await listCoupons();
    return NextResponse.json({ coupons });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load coupons" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      code?: string;
      discount_type?: DiscountType;
      discount_value?: number;
      max_uses?: number | null;
      expires_at?: string | null;
    };

    const code = (body.code ?? "").trim().toUpperCase();
    const discountType = body.discount_type;
    const discountValue = Number(body.discount_value);
    const maxUses =
      body.max_uses === null || body.max_uses === undefined
        ? null
        : Number(body.max_uses);

    if (!code || !/^[A-Z0-9_-]{3,24}$/.test(code)) {
      return NextResponse.json(
        { error: "Code must be 3–24 alphanumeric characters." },
        { status: 400 }
      );
    }

    if (discountType !== "flat" && discountType !== "percent") {
      return NextResponse.json(
        { error: "Discount type must be flat or percent." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (discountType === "percent" && discountValue > 100)
    ) {
      return NextResponse.json(
        { error: "Invalid discount value." },
        { status: 400 }
      );
    }

    const coupon = await createCoupon({
      code,
      discount_type: discountType,
      discount_value: Math.round(discountValue),
      max_uses: maxUses && maxUses > 0 ? Math.round(maxUses) : null,
      expires_at: body.expires_at ? new Date(body.expires_at).toISOString() : null,
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create coupon" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      is_active?: boolean;
    };
    if (!body.id || typeof body.is_active !== "boolean") {
      return NextResponse.json(
        { error: "Coupon id and is_active boolean are required." },
        { status: 400 }
      );
    }
    const coupon = await toggleCouponStatus(body.id, body.is_active);
    return NextResponse.json({ coupon });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update coupon" },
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
        { error: "Coupon id is required." },
        { status: 400 }
      );
    }
    await deleteCoupon(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete coupon" },
      { status: 500 }
    );
  }
}

