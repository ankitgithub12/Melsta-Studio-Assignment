import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const urls = await db.getUrlsWithClickCounts();

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const formattedUrls = urls.map((url) => ({
      id: url._id || url.id,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      title: url.title || url.originalUrl,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      clicksCount: url.clicksCount,
      createdAt: url.createdAt,
    }));

    return NextResponse.json({ urls: formattedUrls });
  } catch (error: any) {
    console.error("API error in list urls: ", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

