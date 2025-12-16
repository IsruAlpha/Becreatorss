import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

function normalizeUsername(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^[@/]/, "");
  return cleaned || null;
}

async function fetchWithRetry(url: string, options: RequestInit, retries = 3, delay = 1000): Promise<Response> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    if (retries <= 0) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return fetchWithRetry(url, options, retries - 1, delay * 2);
  }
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
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://t.me/',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
  };

  try {
    // First try with direct fetch
    let response = await fetchWithRetry(url, { 
      headers,
      cache: 'no-store',
    });

    let html = await response.text();

    // If we get a Cloudflare challenge or rate limit, try alternative methods
    if (!response.ok || response.status === 403 || response.status === 429 || response.url.includes('cloudflare')) {
      // Try alternative user agents
      const userAgents = [
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      ];

      for (const ua of userAgents) {
        try {
          const tempHeaders = { ...headers, 'User-Agent': ua };
          const tempResponse = await fetchWithRetry(url, {
            headers: tempHeaders,
            cache: 'no-store',
          });
          
          if (tempResponse.ok) {
            response = tempResponse;
            html = await response.text();
            break;
          }
        } catch (e) {
          console.warn(`Failed with user agent ${ua}:`, e);
        }
      }
    }

    if (!response.ok) {
      // Try to extract error message from HTML if possible
      let errorMessage = `Failed to fetch Telegram messages (HTTP ${response.status})`;
      try {
        const $ = cheerio.load(html);
        const errorEl = $('.tgme_widget_message_error, .tg_error, .error_message');
        if (errorEl.length) {
          errorMessage = errorEl.first().text().trim() || errorMessage;
        }
      } catch (e) {
        console.error('Error parsing error message:', e);
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    const $ = cheerio.load(html);

    // Extract profile picture
    let profilePicture: string | null = null;
    const imgElement = $(".tgme_page_photo_image img");
    if (imgElement.length > 0) {
      profilePicture = imgElement.attr("src") || null;
      if (profilePicture?.startsWith('//')) {
        profilePicture = 'https:' + profilePicture;
      }
    }

    // Extract messages
    const rawPosts: string[] = [];
    $(".tgme_widget_message_text").each((_, el) => {
      const text = $(el)
        .text()
        .replace(/\s+/g, ' ')
        .trim();
      
      if (text.length >= 25) {
        rawPosts.push(text);
      }
    });

    // If no posts found, try alternative selectors
    if (rawPosts.length === 0) {
      $("[class*='message']").each((_, el) => {
        const text = $(el).text().trim();
        if (text.length >= 25) {
          rawPosts.push(text);
        }
      });
    }

    // If still no posts, try to get channel description
    if (rawPosts.length === 0) {
      const description = $('meta[property="og:description"]').attr('content') || 
                         $('meta[name="description"]').attr('content');
      if (description && description.length >= 25) {
        rawPosts.push(description);
      }
    }

    // If still no posts, check if this is a private channel
    if (rawPosts.length === 0) {
      const errorMessage = $('.tgme_widget_message_error').text().trim() ||
                         'No public messages found. The channel might be private or have no messages.';
      
      if (errorMessage) {
        return NextResponse.json(
          { error: errorMessage },
          { status: 404 }
        );
      }
    }

    // Clean and deduplicate posts
    const cleaned = Array.from(new Set(
      rawPosts
        .filter(post => post && post.length >= 25)
        .map(post => post.replace(/\s+/g, ' ').trim())
    )).slice(0, 10);

    return NextResponse.json({ 
      posts: cleaned,
      profilePicture 
    });
  } catch (error) {
    console.error("Error fetching Telegram messages:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      { 
        error: `Unable to fetch Telegram messages: ${errorMessage}`,
        details: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: 500 }
    );
  }
}



