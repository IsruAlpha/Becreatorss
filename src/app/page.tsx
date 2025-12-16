"use client";

import { useState } from "react";

type GeneratedPost = {
  id: number;
  content: string;
};

export default function Home() {
  const [username, setUsername] = useState("");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  const canGenerate = username.trim().length > 0 && topic.trim().length > 0;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGenerate || loading) return;

    setLoading(true);
    setError(null);
    setPosts([]);
    setLoadingStage("Fetching creator posts...");

    const cleanUsername = username.trim().replace(/^@/, "");

    try {
      // Step 1: Fetch Telegram posts
      const fetchRes = await fetch(
        `/api/fetch-telegram?username=${encodeURIComponent(cleanUsername)}`
      );

      const fetchData = await fetchRes.json();

      if (!fetchRes.ok) {
        setError(
          fetchData.error ??
            "Failed to fetch creator posts. Make sure the Telegram channel is public."
        );
        return;
      }

      const creatorPosts: string[] = fetchData.posts ?? [];
      setProfilePicture(fetchData.profilePicture || null);

      if (creatorPosts.length < 3) {
        setError(
          `Found only ${creatorPosts.length} posts. Need at least 3 posts to analyze style.`
        );
        return;
      }

      // Step 2: Generate posts using style analysis
      setLoadingStage("Analyzing style and generating posts...");

      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          creatorPosts,
          topic: topic.trim(),
          username: cleanUsername,
        }),
      });

      const generateData = await generateRes.json();

      if (!generateRes.ok) {
        setError(
          generateData.error ?? "Failed to generate posts. Please try again."
        );
        return;
      }

      const generated: GeneratedPost[] = (generateData.posts ?? []).map(
        (content: string, index: number) => ({
          id: index,
          content,
        })
      );

      setPosts(generated);
    } catch (err) {
      console.error(err);
      setError("Unable to reach the generator. Check your connection and try again.");
    } finally {
      setLoading(false);
      setLoadingStage(null);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error("Failed to copy text", err);
    }
  };

  // Helper to clean username for display (remove leading @)
  const getCleanUsername = (raw: string): string => {
    return raw.trim().replace(/^@/, "") || "creator";
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-grid text-white">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-500/10 via-transparent to-fuchsia-500/10" />

      <main className="relative z-10 flex w-full max-w-3xl flex-col items-center px-6 py-16 sm:px-10">
        {/* Logo / brand */}
        <div className="mb-10 flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="beCreator"
              className="h-9 w-9 rounded-2xl shadow-lg shadow-sky-500/40"
            />
            <span className="text-sm font-medium tracking-tight text-zinc-200">
              beCreator
            </span>
          </div>
          <span className="hidden text-xs text-zinc-500 sm:inline">
            Powered by Groq · Llama 3.1
          </span>
        </div>

        {/* Hero */}
        <section className="mb-10 flex w-full flex-col items-center text-center sm:items-start sm:text-left">
          <h1 className="mb-3 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl md:text-5xl">
            Generate posts from your{" "}
            <span className="text-zinc-50">
              favorite creator.
            </span>
          </h1>
          <p className="max-w-xl text-pretty text-sm text-zinc-400 sm:text-base">
            Paste a Telegram handle and topic. Get 3 AI-crafted posts that
            capture their voice, style, and perspective.
          </p>
        </section>

        {/* Input card */}
        <section className="w-full rounded-3xl border border-white/5 bg-zinc-950/70 p-5 shadow-[0_18px_60px_rgba(0,0,0,0.65)] backdrop-blur-md sm:p-6">
          <form
            onSubmit={handleGenerate}
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="username"
                className="mb-1 block text-xs font-medium uppercase tracking-[0.2em] text-zinc-500"
              >
                Telegram username
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-zinc-500">
                  @
                </span>
                <input
                  id="username"
                  type="text"
                  placeholder="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  suppressHydrationWarning
                  className="h-11 w-full rounded-2xl border border-white/10 bg-zinc-900/60 px-8 text-sm text-zinc-50 outline-none ring-0 transition focus:border-sky-400 focus:bg-zinc-900 focus:ring-2 focus:ring-sky-500/40"
                />
              </div>
            </div>

            <div className="flex-1">
              <label
                htmlFor="topic"
                className="mb-1 block text-xs font-medium uppercase tracking-[0.2em] text-zinc-500"
              >
                Topic
              </label>
              <input
                id="topic"
                type="text"
                placeholder="e.g. launching a new course"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                suppressHydrationWarning
                className="h-11 w-full rounded-2xl border border-white/10 bg-zinc-900/60 px-3 text-sm text-zinc-50 outline-none ring-0 transition focus:border-sky-400 focus:bg-zinc-900 focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={!canGenerate || loading}
              className="mt-1 inline-flex h-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500 px-5 text-sm font-medium text-white shadow-md shadow-sky-500/40 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400 sm:mt-0"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
                  Generating…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <span>Generate</span>
                  <span className="text-lg leading-none">↗</span>
                </span>
              )}
            </button>
          </form>

          {error && (
            <p className="mt-3 text-sm text-rose-400">
              {error}
            </p>
          )}
        </section>

        {/* Results */}
        <section className="mt-8 flex w-full flex-col gap-4">
          {loading && posts.length === 0 && (
            <div className="rounded-2xl border border-white/5 bg-zinc-950/80 p-4 text-sm text-zinc-400">
              {loadingStage ? (
                <>
                  {loadingStage}{" "}
                  <span className="font-medium text-zinc-200">
                    @{getCleanUsername(username)}
                  </span>
                  …
                </>
              ) : (
                <>
                  Cooking up posts that sound just like{" "}
                  <span className="font-medium text-zinc-200">
                    @{getCleanUsername(username)}
                  </span>
                  …
                </>
              )}
            </div>
          )}

          {posts.length > 0 && (
            <div className="space-y-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="group flex gap-3 rounded-2xl border border-white/5 bg-zinc-950/80 p-4 text-left shadow-[0_14px_40px_rgba(0,0,0,0.55)] transition hover:border-sky-400/60"
                >
                  {profilePicture ? (
                    <img
                      src={profilePicture}
                      alt={`@${getCleanUsername(username)}`}
                      className="mt-1 h-7 w-7 shrink-0 rounded-full object-cover opacity-80 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="mt-1 h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-sky-400 to-fuchsia-500 opacity-80 group-hover:opacity-100" />
                  )}
                  <div className="flex-1 space-y-3">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-100">
                      {post.content}
                    </p>
                    <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
                      <span>@{getCleanUsername(username)}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(post.content)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-zinc-900/70 px-3 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-sky-400/60 hover:bg-zinc-900"
                      >
                        <span className="text-xs">⧉</span>
                        Copy
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && posts.length === 0 && !error && (
            <p className="mt-4 text-center text-xs text-zinc-500 sm:text-left">
              Tip: try a creator you love and a very specific topic to get
              spookily on-brand posts.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

