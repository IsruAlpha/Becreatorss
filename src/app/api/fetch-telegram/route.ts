import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

function normalizeUsername(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^@/, "");
  return cleaned || null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = normalizeUsername(searchParams.get("username"));

  if (!username) {
    return NextResponse.json(
      { error: "Missing or empty Telegram username." },
      { status: 400 }
    );
  }

  const url = `https://t.me/s/${encodeURIComponent(username)}`;

  try {
    const response = await fetch(url, {
      // Pretend to be a regular browser to reduce the chance of being blocked.
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `Failed to fetch Telegram messages for @${username}.`,
          status: response.status,
        },
        { status: 502 }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract profile picture
    let profilePicture: string | null = null;
    const imgElement = $(".tgme_page_photo_image img");
    if (imgElement.length > 0) {
      profilePicture = imgElement.attr("src") || null;
    }

    const rawPosts: string[] = [];

    // Telegram public channel HTML layout (may change over time):
    // Each message is wrapped in .tgme_widget_message_wrap
    // Text content usually appears inside .tgme_widget_message_text
    $(".tgme_widget_message_wrap").each((_, wrap) => {
      const textEl = $(wrap).find(".tgme_widget_message_text");
      if (!textEl.length) return;

      const text = textEl
        .text()
        .replace(/\r/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim();

      if (text) {
        rawPosts.push(text);
      }
    });

    // Remove empty or very short posts
    const cleaned = rawPosts.filter((post) => post && post.length >= 25);

    // Keep only the last 10 posts (assuming Telegram lists messages oldest -> newest)
    const lastTen = cleaned.slice(-10);

    return NextResponse.json({ posts: lastTen, profilePicture });
  } catch (error) {
    console.error("Error fetching Telegram messages:", error);
    return NextResponse.json(
      { error: "Unable to fetch Telegram messages right now." },
      { status: 500 }
    );
  }
}



