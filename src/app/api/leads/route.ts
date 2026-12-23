import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { addLead, listLeads } from "@/lib/storage";
import { getActiveFreeResourceAsync } from "@/lib/catalog";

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
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      resourceName?: string;
    };
    const email = body.email?.trim() || "";
    const name = body.name?.trim() || "";
    const activeResource = await getActiveFreeResourceAsync();
    const resourceName =
      body.resourceName?.trim() || activeResource.title;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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

