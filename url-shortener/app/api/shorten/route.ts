import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Base62 random short code generator
function generateShortCode(length = 6): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  const randomValues = new Uint32Array(length);
  // Safe random numbers
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i++) {
      result += chars.charAt(randomValues[i] % chars.length);
    }
  } else {
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }
  return result;
}

// Simple utility to fetch title of the web page
async function fetchPageTitle(url: string): Promise<string> {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    
    if (!res.ok) return new URL(url).hostname;
    
    const text = await res.text();
    const match = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (match && match[1]) {
      return match[1].trim();
    }
    return new URL(url).hostname;
  } catch (error) {
    console.error("Error fetching title: ", error);
    try {
      return new URL(url).hostname;
    } catch {
      return "Untitled Page";
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { originalUrl, customCode } = body;

    if (!originalUrl) {
      return NextResponse.json({ error: "Original URL is required" }, { status: 400 });
    }

    // Validate URL format
    let formattedUrl = originalUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    try {
      new URL(formattedUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 });
    }

    let code = "";
    if (customCode && customCode.trim() !== "") {
      code = customCode.trim();
      // Validate custom code
      if (!/^[a-zA-Z0-9_-]{3,15}$/.test(code)) {
        return NextResponse.json(
          { error: "Custom code must be 3-15 alphanumeric characters (or hyphens/underscores)" },
          { status: 400 }
        );
      }

      // Check duplicate custom code
      const existing = await db.findUrlByShortCode(code);
      if (existing) {
        return NextResponse.json({ error: "Custom short code is already taken" }, { status: 400 });
      }
    } else {
      // Generate unique short code
      let attempts = 0;
      let isUnique = false;
      while (!isUnique && attempts < 5) {
        code = generateShortCode();
        const existing = await db.findUrlByShortCode(code);
        if (!existing) {
          isUnique = true;
        }
        attempts++;
      }
      if (!isUnique) {
        return NextResponse.json({ error: "Failed to generate unique code, please try again" }, { status: 500 });
      }
    }

    // Fetch site title
    const title = await fetchPageTitle(formattedUrl);

    // Save to Database
    const newUrl = await db.createUrl({
      originalUrl: formattedUrl,
      shortCode: code,
      title,
    });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const shortUrl = `${baseUrl}/${code}`;

    return NextResponse.json(
      {
        message: "URL shortened successfully",
        url: {
          id: newUrl.id,
          originalUrl: newUrl.originalUrl,
          shortCode: newUrl.shortCode,
          title: newUrl.title,
          shortUrl,
          createdAt: newUrl.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("API error in shorten: ", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
