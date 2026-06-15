import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  try {
    const { shortCode } = await params;

    if (!shortCode) {
      return NextResponse.redirect(new URL("/?error=invalid_code", req.url));
    }

    // Find the URL mapping
    const urlDoc = await db.findUrlByShortCode(shortCode);

    if (!urlDoc) {
      return NextResponse.redirect(new URL("/?error=not_found", req.url));
    }

    // Capture metadata for click analytics
    const userAgent = req.headers.get("user-agent") || undefined;
    const referer = req.headers.get("referer") || req.headers.get("referrer") || undefined;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || (req as any).ip || undefined;

    // Track click event (await to ensure it persists before redirecting)
    await db.createClick({
      urlId: urlDoc.id,
      userAgent,
      referer,
      ip,
      timestamp: new Date(),
    });

    // Perform redirect to original URL
    return NextResponse.redirect(new URL(urlDoc.originalUrl));
  } catch (error) {
    console.error("Error in redirect handler: ", error);
    return NextResponse.redirect(new URL("/?error=server_error", req.url));
  }
}

