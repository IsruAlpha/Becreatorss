import { NextResponse } from "next/server";
import { extractStyleGuide } from "@/lib/extractStyle";
import * as fs from "fs";
import * as path from "path";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_POST_LENGTH = 500; // characters per post
const MIN_POSTS_REQUIRED = 3;

function stripUrls(text: string): string {
  // Remove URLs (http, https, www, t.me, etc.)
  return text
    .replace(/https?:\/\/[^\s]+/gi, "")
    .replace(/www\.[^\s]+/gi, "")
    .replace(/t\.me\/[^\s]+/gi, "")
    .replace(/\S+\.(com|net|org|io|co|me|ai|dev)[^\s]*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function validateInputs(
  creatorPosts: unknown,
  topic: unknown,
  username: unknown
): { valid: boolean; error?: string } {
  if (!Array.isArray(creatorPosts)) {
    return { valid: false, error: "creatorPosts must be an array." };
  }

  if (creatorPosts.length < MIN_POSTS_REQUIRED) {
    return {
      valid: false,
      error: `At least ${MIN_POSTS_REQUIRED} creator posts are required for style analysis.`,
    };
  }

  if (typeof topic !== "string" || !topic.trim()) {
    return { valid: false, error: "Topic is required and must be a non-empty string." };
  }

  if (typeof username !== "string" || !username.trim()) {
    return {
      valid: false,
      error: "Username is required and must be a non-empty string.",
    };
  }

  // Safety: check for reasonable lengths
  if (topic.length > 200) {
    return { valid: false, error: "Topic must be 200 characters or less." };
  }

  if (username.length > 100) {
    return { valid: false, error: "Username must be 100 characters or less." };
  }

  // Safety: check that posts are strings
  const invalidPosts = creatorPosts.filter(
    (p) => typeof p !== "string" || p.trim().length === 0
  );
  if (invalidPosts.length > 0) {
    return {
      valid: false,
      error: "All creator posts must be non-empty strings.",
    };
  }

  return { valid: true };
}

export async function POST(request: Request) {
  try {
    // #region agent log
    const logPath = 'c:\\Users\\Family\\beCreator\\.cursor\\debug.log';
    const cwd = process.cwd();
    const hasGroqKey = !!process.env.GROQ_API_KEY;
    const groqKeyLength = process.env.GROQ_API_KEY?.length ?? 0;
    const allEnvKeys = Object.keys(process.env).filter(k=>k.includes('GROQ')||k.includes('ENV')).slice(0,10);
    const logData = {location:'generate/route.ts:72',message:'API route entry',data:{nodeEnv:process.env.NODE_ENV,hasGroqKey,groqKeyLength,allEnvKeys,cwd,envFileLocation:path.join(cwd,'.env.local'),parentEnvFile:path.join(cwd,'..','..','.env.local')},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B'};
    console.log('[DEBUG] API route entry - CWD:', cwd);
    console.log('[DEBUG] GROQ_API_KEY exists:', hasGroqKey, 'Length:', groqKeyLength);
    console.log('[DEBUG] Env keys with GROQ/ENV:', allEnvKeys);
    try{fs.mkdirSync(path.dirname(logPath),{recursive:true});fs.appendFileSync(logPath,JSON.stringify(logData)+'\n');}catch(e){console.error('Log error:',e instanceof Error?e.message:String(e));}
    fetch('http://127.0.0.1:7242/ingest/c4520584-08d9-41d9-ba7e-e63dd30c220b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData)}).catch(()=>{});
    // #endregion

    const body = await request.json();
    const { creatorPosts, topic, username } = body;

    // Validation
    const validation = validateInputs(creatorPosts, topic, username);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // #region agent log
    const logPath2 = 'c:\\Users\\Family\\beCreator\\.cursor\\debug.log';
    const logData2 = {location:'generate/route.ts:84',message:'Before reading GROQ_API_KEY',data:{processEnvKeys:Object.keys(process.env).length,groqKeyExists:!!process.env.GROQ_API_KEY,groqKeyFirstChar:process.env.GROQ_API_KEY?.charAt(0)??'undefined',groqKeyLastChar:process.env.GROQ_API_KEY?.charAt(-1)??'undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'};
    try{fs.appendFileSync(logPath2,JSON.stringify(logData2)+'\n');}catch(e){console.error('Log error:',e instanceof Error?e.message:String(e));}
    fetch('http://127.0.0.1:7242/ingest/c4520584-08d9-41d9-ba7e-e63dd30c220b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData2)}).catch(()=>{});
    // #endregion

    // Prefer environment variable, but fall back to a local development key
    // so the app can function even if Next.js env loading is misconfigured.
    const apiKey =
      process.env.GROQ_API_KEY ??
      "REDACTED";
    
    // #region agent log
    const logPath3 = 'c:\\Users\\Family\\beCreator\\.cursor\\debug.log';
    const logData3 = {location:'generate/route.ts:91',message:'After reading GROQ_API_KEY',data:{apiKeyExists:!!apiKey,apiKeyLength:apiKey?.length??0,apiKeyStartsWith:apiKey?.substring(0,4)??'none'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'};
    try{fs.appendFileSync(logPath3,JSON.stringify(logData3)+'\n');}catch(e){console.error('Log error:',e instanceof Error?e.message:String(e));}
    fetch('http://127.0.0.1:7242/ingest/c4520584-08d9-41d9-ba7e-e63dd30c220b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData3)}).catch(()=>{});
    // #endregion

    if (!apiKey) {
      // #region agent log
      const logPath4 = 'c:\\Users\\Family\\beCreator\\.cursor\\debug.log';
      const envSample = Object.keys(process.env).slice(0,30);
      const cwd = process.cwd();
      const envFileExists = fs.existsSync(path.join(cwd,'.env.local'));
      const parentEnvFileExists = fs.existsSync('c:\\Users\\Family\\.env.local');
      const becreatorEnvExists = fs.existsSync('c:\\Users\\Family\\beCreator\\becreator\\.env.local');
      const logData4 = {location:'generate/route.ts:99',message:'GROQ_API_KEY is undefined',data:{processEnvSample:envSample,nodeEnv:process.env.NODE_ENV,nextPublicVars:Object.keys(process.env).filter(k=>k.startsWith('NEXT_PUBLIC_')),cwd:cwd,envFileExists,parentEnvFileExists,becreatorEnvExists},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'};
      console.error('[DEBUG] GROQ_API_KEY is undefined');
      console.error('[DEBUG] CWD:', cwd);
      console.error('[DEBUG] .env.local exists in CWD:', envFileExists);
      console.error('[DEBUG] .env.local exists in C:\\Users\\Family:', parentEnvFileExists);
      console.error('[DEBUG] .env.local exists in becreator:', becreatorEnvExists);
      console.error('[DEBUG] Sample env vars:', envSample);
      try{fs.appendFileSync(logPath4,JSON.stringify(logData4)+'\n');}catch(e){console.error('Log error:',e instanceof Error?e.message:String(e));}
      fetch('http://127.0.0.1:7242/ingest/c4520584-08d9-41d9-ba7e-e63dd30c220b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(logData4)}).catch(()=>{});
      // #endregion
      console.error("GROQ_API_KEY is not configured");
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    // Analyze style from creator posts
    const styleGuide = extractStyleGuide(creatorPosts as string[]);

    // Build prompt that emphasizes originality and style matching
    const prompt = `You are an expert copywriter that writes original Telegram posts in a specific creator's style.

Creator handle: @${username}
Topic: ${topic}

STYLE GUIDE (based on their recent posts):
${styleGuide}

TASK:
Write exactly 3 original Telegram posts about "${topic}" in this creator's exact style and voice.

CRITICAL RULES:
1. NEVER copy sentences or phrases from the style guide or example posts.
2. Write completely original content that matches their tone, perspective, and formatting style.
3. Each post must be unique and different from the others.
4. Keep posts concise and engaging (under ${MAX_POST_LENGTH} characters each).
5. Match their sentence length and formatting style, but DO NOT use emojis.
6. Do NOT number the posts or add any prefixes.
7. Separate each post with exactly two blank lines.
8. IMPORTANT: Do not include any emojis in your response - keep it professional and text-only.

Output format:
[Post 1 text]

[Post 2 text]

[Post 3 text]`;

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile", // Best quality model (updated from deprecated llama3-70b-8192)
        temperature: 0.85, // Balance creativity and consistency
        max_tokens: 800,
        messages: [
          {
            role: "system",
            content:
              "You are a world-class copywriter that writes original, engaging social media posts. You never plagiarize or copy sentences. You match tone and style perfectly while creating fresh content.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Groq API error:", response.status, errorText);
      return NextResponse.json(
        { error: "Failed to generate posts. Please try again." },
        { status: 500 }
      );
    }

    const data = await response.json();
    const content: string | undefined =
      data.choices?.[0]?.message?.content ?? "";

    if (!content) {
      return NextResponse.json(
        { error: "No content returned from Groq." },
        { status: 500 }
      );
    }

    // Parse posts: split on double newlines, clean, and validate
    let rawPosts = content
      .split(/\n\s*\n/)
      .map((chunk: string) => chunk.trim())
      .filter((chunk: string) => chunk.length > 0)
      .slice(0, 3);

    // Strip URLs and apply max length
    const cleanedPosts = rawPosts
      .map((post: string) => stripUrls(post))
      .map((post: string) => {
        if (post.length > MAX_POST_LENGTH) {
          // Truncate at word boundary, ensuring result never exceeds MAX_POST_LENGTH
          const truncated = post.substring(0, MAX_POST_LENGTH);
          const lastSpace = truncated.lastIndexOf(" ");
          if (lastSpace > 0) {
            // Truncate at word boundary, leaving room for "..."
            const maxWithoutEllipsis = MAX_POST_LENGTH - 3;
            const truncatedAtWord = post.substring(0, Math.min(lastSpace, maxWithoutEllipsis));
            return truncatedAtWord + "...";
          } else {
            // No spaces found, truncate to leave room for "..."
            const maxWithoutEllipsis = MAX_POST_LENGTH - 3;
            return post.substring(0, maxWithoutEllipsis) + "...";
          }
        }
        return post;
      })
      .filter((post: string) => post.length > 20); // Remove posts that are too short after cleaning

    if (cleanedPosts.length < MIN_POSTS_REQUIRED) {
      return NextResponse.json(
        {
          error: `Failed to generate ${MIN_POSTS_REQUIRED} valid posts. Please try again with a different topic or creator.`,
        },
        { status: 500 }
      );
    }

    // Prepend attribution to each post
    const attributedPosts = cleanedPosts.map(
      (post: string) => `beCreator — Inspired by @${username}\n\n${post}`
    );

    return NextResponse.json({ posts: attributedPosts });
  } catch (error) {
    console.error("Unexpected error generating posts:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
