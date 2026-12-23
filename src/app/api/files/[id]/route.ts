import { NextResponse } from "next/server";
import { getUploadedPdfAsync } from "@/lib/catalog";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const result = await getUploadedPdfAsync(id);
  if (!result) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const asDownload = searchParams.get("download") === "1";

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${asDownload ? "attachment" : "inline"}; filename="${result.fileName}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

