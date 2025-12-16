function average(numbers: number[]): number {
  if (!numbers.length) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

export function extractStyleGuide(posts: string[]): string {
  if (!posts || posts.length === 0) {
    return "No posts provided, so a style guide cannot be generated.";
  }

  const joined = posts.join("\n\n");

  const exclamationRate =
    (joined.match(/!/g)?.length ?? 0) / Math.max(joined.length, 1);
  const questionRate =
    (joined.match(/\?/g)?.length ?? 0) / Math.max(joined.length, 1);
  const emojiMatches = joined.match(
    /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}]/gu
  );
  const emojiDensity = (emojiMatches?.length ?? 0) / posts.length;

  const firstPersonCount =
    (joined.match(/\b(I|I'm|I've|me|my|mine|we|we're|our|ours)\b/gi)?.length ??
      0);
  const secondPersonCount =
    (joined.match(/\b(you|you're|you've|your|yours)\b/gi)?.length ?? 0);

  const sentences = joined
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceWordCounts = sentences.map(
    (s) => s.split(/\s+/).filter(Boolean).length
  );
  const avgSentenceWords = average(sentenceWordCounts);

  const hasBullets = /(^|\n)[\-•*]/m.test(joined);
  const hasHashtags = /#\w+/.test(joined);
  const hasAllCapsWords = /\b[A-Z]{4,}\b/.test(joined);

  // Tone
  let tone = "mostly neutral and conversational";
  if (exclamationRate > 0.01 || emojiDensity > 0.8) {
    tone = "energetic, enthusiastic, and hype‑driven";
  } else if (questionRate > 0.01) {
    tone = "curious and engagement‑focused, inviting replies and reflection";
  }

  // Perspective
  let perspective = "mixed perspective";
  if (firstPersonCount > secondPersonCount * 1.2) {
    perspective = "first‑person, sharing personal experiences and opinions";
  } else if (secondPersonCount > firstPersonCount * 1.2) {
    perspective =
      "second‑person, speaking directly to the reader with 'you' language";
  }

  // Sentence length
  let sentenceLength = "short to medium sentences";
  if (avgSentenceWords <= 10) {
    sentenceLength = "very short, punchy sentences";
  } else if (avgSentenceWords >= 22) {
    sentenceLength = "longer, paragraph‑style sentences";
  }

  // Writing style & formatting
  const styleFragments: string[] = [];
  if (emojiDensity > 0.3) styleFragments.push("frequent emoji for emphasis");
  if (hasHashtags) styleFragments.push("selective use of hashtags");
  if (hasBullets) styleFragments.push("occasional bullet lists");
  if (hasAllCapsWords) styleFragments.push("ALL‑CAPS words for strong emphasis");

  const styleDetail =
    styleFragments.length > 0
      ? styleFragments.join(", ")
      : "plain text without heavy formatting tricks";

  return [
    "Style guide for this creator:",
    "",
    `• Tone: ${tone}.`,
    `• Writing style: ${styleDetail}.`,
    `• Perspective: ${perspective}.`,
    `• Formatting: ${
      hasBullets
        ? "mix of short paragraphs and occasional bullets or line breaks."
        : "short paragraphs separated by clean line breaks."
    }`,
    `• Sentence length: ${sentenceLength} (on average about ${Math.round(
      avgSentenceWords || 1
    )} words per sentence).`,
  ].join("\n");
}



