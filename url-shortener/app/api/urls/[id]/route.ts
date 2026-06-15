import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Simple helpers to parse browser and device from User Agent string
function parseUserAgent(uaStr?: string) {
  if (!uaStr) return { browser: "Unknown", device: "Unknown" };

  let browser = "Other";
  if (/chrome|crios/i.test(uaStr) && !/edge|edg/i.test(uaStr) && !/opr/i.test(uaStr)) {
    browser = "Chrome";
  } else if (/safari/i.test(uaStr) && !/chrome|crios/i.test(uaStr)) {
    browser = "Safari";
  } else if (/firefox|fxios/i.test(uaStr)) {
    browser = "Firefox";
  } else if (/edge|edg/i.test(uaStr)) {
    browser = "Edge";
  } else if (/opr/i.test(uaStr)) {
    browser = "Opera";
  }

  let device = "Desktop";
  if (/mobile|android|iphone|ipad|phone/i.test(uaStr)) {
    device = "Mobile";
  } else if (/tablet|ipad/i.test(uaStr)) {
    device = "Tablet";
  }

  return { browser, device };
}

// Helper to parse referrers nicely
function parseReferrer(refStr?: string): string {
  if (!refStr) return "Direct";
  try {
    const url = new URL(refStr);
    let host = url.hostname.replace("www.", "");
    return host || "Direct";
  } catch {
    return "Direct";
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Invalid URL ID" }, { status: 400 });
    }

    // Fetch the URL details
    const urlDoc = await db.findUrlById(id);
    if (!urlDoc) {
      return NextResponse.json({ error: "URL not found" }, { status: 404 });
    }

    // Fetch all clicks for this URL
    const clicks = await db.findClicksByUrlId(id);

    const totalClicks = clicks.length;

    // 1. Click logs (detailed list of recent clicks)
    const recentClicks = clicks.slice(0, 30).map((click) => {
      const { browser, device } = parseUserAgent(click.userAgent);
      return {
        id: click._id,
        timestamp: click.timestamp,
        browser,
        device,
        referer: parseReferrer(click.referer),
        ip: click.ip ? `${click.ip.substring(0, 7)}...` : "Anonymous", // Hide IP for privacy
      };
    });

    // 2. Click statistics over time (grouped by day for the last 30 days)
    const clicksByDateMap: Record<string, number> = {};
    
    // Initialize last 7 days with 0 clicks
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      clicksByDateMap[dateStr] = 0;
    }

    clicks.forEach((click) => {
      const dateStr = new Date(click.timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      // Group all historical clicks within the map (update only if key exists, or dynamic add)
      if (clicksByDateMap[dateStr] !== undefined) {
        clicksByDateMap[dateStr]++;
      } else {
        // If it's older clicks, we can still add them or restrict to last 14 days
        // Let's add them dynamic if we want full history, but we keep it clean
        clicksByDateMap[dateStr] = (clicksByDateMap[dateStr] || 0) + 1;
      }
    });

    // Convert map to sorted array (chronological order)
    const clicksOverTime = Object.keys(clicksByDateMap)
      .map((date) => ({
        date,
        clicks: clicksByDateMap[date],
      }))
      // Sort if needed, but our initialization is chronological. If dynamic keys were added, sort them.
      .slice(-14); // Keep last 14 active days for clean chart display

    // 3. Referrer distribution stats
    const referrersMap: Record<string, number> = {};
    const browsersMap: Record<string, number> = {};
    const devicesMap: Record<string, number> = {};

    clicks.forEach((click) => {
      const ref = parseReferrer(click.referer);
      referrersMap[ref] = (referrersMap[ref] || 0) + 1;

      const { browser, device } = parseUserAgent(click.userAgent);
      browsersMap[browser] = (browsersMap[browser] || 0) + 1;
      devicesMap[device] = (devicesMap[device] || 0) + 1;
    });

    const referrerStats = Object.keys(referrersMap).map((key) => ({
      name: key,
      count: referrersMap[key],
    })).sort((a, b) => b.count - a.count).slice(0, 5); // top 5 referrers

    const browserStats = Object.keys(browsersMap).map((key) => ({
      name: key,
      count: browsersMap[key],
    })).sort((a, b) => b.count - a.count);

    const deviceStats = Object.keys(devicesMap).map((key) => ({
      name: key,
      count: devicesMap[key],
    })).sort((a, b) => b.count - a.count);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    return NextResponse.json({
      url: {
        id: urlDoc._id,
        originalUrl: urlDoc.originalUrl,
        shortCode: urlDoc.shortCode,
        title: urlDoc.title || urlDoc.originalUrl,
        shortUrl: `${baseUrl}/${urlDoc.shortCode}`,
        createdAt: urlDoc.createdAt,
      },
      analytics: {
        totalClicks,
        recentClicks,
        clicksOverTime,
        referrerStats,
        deviceStats,
        browserStats,
      },
    });
  } catch (error: any) {
    console.error("API error in get url details: ", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
