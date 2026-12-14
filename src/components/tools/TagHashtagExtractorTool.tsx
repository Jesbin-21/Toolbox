"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Hash,
  Scissors,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { useAutoScrollToResult } from "@/hooks/useAutoScrollToResult";

type ActiveTab = "optimizer" | "extractor";

interface TagItem {
  id: string;
  value: string;
  cumulativeChars: number;
  isOverLimit: boolean;
}

const MAX_YOUTUBE_TAG_CHARS = 500;

const SAMPLE_TAGS_INPUT = `youtube shorts tips, YouTube Shorts Tips,  shorts safe zone ,
video editing workflow, creator tools!, youtube seo,
youtube chapters,   thumbnail design  , youtube seo,
how to grow on youtube 2026, short form video tips`;

const SAMPLE_SOURCE_SNIPPET = `<meta name="keywords" content="youtube shorts, shorts editing, premiere pro workflow, creator toolbox, safe zone overlay, thumbnail preview, youtube seo">`;

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\\u0026/g, "&")
    .replace(/\\"/g, '"');
}

function extractTagsFromHtmlOrMeta(raw: string): string[] {
  const results: string[] = [];

  // 1. Match <meta name="keywords" content="..."> in either attribute order
  const metaRegexA =
    /<meta\b[^>]*\bname=["']keywords["'][^>]*\bcontent=["']([^"']*)["'][^>]*>/gi;
  const metaRegexB =
    /<meta\b[^>]*\bcontent=["']([^"']*)["'][^>]*\bname=["']keywords["'][^>]*>/gi;

  for (const regex of [metaRegexA, metaRegexB]) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(raw)) !== null) {
      const content = decodeHtmlEntities(match[1]);
      for (const part of content.split(",")) {
        const cleaned = part.replace(/\s+/g, " ").trim();
        if (cleaned) results.push(cleaned);
      }
    }
  }

  // 2. Match ytInitialPlayerResponse JSON: "keywords":["tag1","tag2",...]
  const jsonKeywordsRegex = /"keywords"\s*:\s*\[((?:[^\]])*)\]/g;
  let jsonMatch: RegExpExecArray | null;
  while ((jsonMatch = jsonKeywordsRegex.exec(raw)) !== null) {
    const arrayBody = jsonMatch[1];
    const stringLiteralRegex = /"((?:\\.|[^"\\])*)"/g;
    let strMatch: RegExpExecArray | null;
    while ((strMatch = stringLiteralRegex.exec(arrayBody)) !== null) {
      const cleaned = decodeHtmlEntities(strMatch[1])
        .replace(/\s+/g, " ")
        .trim();
      if (cleaned) results.push(cleaned);
    }
  }

  // Deduplicate case-insensitively
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const tag of results) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(tag);
    }
  }
  return unique;
}

function parseMessyTags(raw: string): {
  tags: TagItem[];
  duplicatesRemoved: number;
  totalChars: number;
  formattedTagsText: string;
  hashtags: string[];
  topThreeHashtags: string[];
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      tags: [],
      duplicatesRemoved: 0,
      totalChars: 0,
      formattedTagsText: "",
      hashtags: [],
      topThreeHashtags: [],
    };
  }

  // If user pasted HTML source or <meta name="keywords"> directly into Tab 1, extract it
  let tokens: string[];
  if (
    /<meta\b[^>]*keywords/i.test(trimmed) ||
    /"keywords"\s*:\s*\[/i.test(trimmed)
  ) {
    tokens = extractTagsFromHtmlOrMeta(trimmed);
  } else {
    tokens = trimmed.split(/[\n,;]+/);
  }

  const seenTags = new Set<string>();
  const cleanedStrings: string[] = [];
  let duplicatesRemoved = 0;

  for (const token of tokens) {
    const cleaned = token
      .replace(/^#+/, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleaned) continue;

    const lower = cleaned.toLowerCase();
    if (seenTags.has(lower)) {
      duplicatesRemoved += 1;
      continue;
    }

    seenTags.add(lower);
    cleanedStrings.push(cleaned);
  }

  let runningChars = 0;
  const tags: TagItem[] = cleanedStrings.map((value, index) => {
    runningChars =
      index === 0 ? value.length : runningChars + 2 + value.length;
    return {
      id: `${index}-${value.toLowerCase()}`,
      value,
      cumulativeChars: runningChars,
      isOverLimit: runningChars > MAX_YOUTUBE_TAG_CHARS,
    };
  });

  const formattedTagsText = cleanedStrings.join(", ");
  const totalChars = formattedTagsText.length;

  // Generate clean #hashtags stripping spaces and special characters
  const seenHashtags = new Set<string>();
  const hashtags: string[] = [];
  for (const tag of cleanedStrings) {
    const compact = tag.replace(/[^\p{L}\p{N}]/gu, "");
    if (!compact) continue;
    const formatted = `#${compact}`;
    const lower = formatted.toLowerCase();
    if (!seenHashtags.has(lower)) {
      seenHashtags.add(lower);
      hashtags.push(formatted);
    }
  }

  return {
    tags,
    duplicatesRemoved,
    totalChars,
    formattedTagsText,
    hashtags,
    topThreeHashtags: hashtags.slice(0, 3),
  };
}

export function TagHashtagExtractorTool() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("optimizer");
  const {
    resultRef: optimizerResultRef,
    isHighlighted: optimizerHighlighted,
    triggerScrollToResult: triggerOptimizerScroll,
  } = useAutoScrollToResult<HTMLDivElement>();
  const {
    resultRef: extractorResultRef,
    isHighlighted: extractorHighlighted,
    triggerScrollToResult: triggerExtractorScroll,
  } = useAutoScrollToResult<HTMLDivElement>();

  // Tab 1 state
  const [rawTagsInput, setRawTagsInput] = useState<string>(SAMPLE_TAGS_INPUT);
  const [copiedAction, setCopiedAction] = useState<string | null>(null);

  // Tab 2 state
  const [videoUrlInput, setVideoUrlInput] = useState<string>("");
  const [sourcePasteInput, setSourcePasteInput] = useState<string>("");
  const [copiedPill, setCopiedPill] = useState<string | null>(null);

  const parsed = useMemo(() => parseMessyTags(rawTagsInput), [rawTagsInput]);
  const videoId = useMemo(
    () => extractYouTubeVideoId(videoUrlInput),
    [videoUrlInput]
  );
  const extractedVideoTags = useMemo(
    () => extractTagsFromHtmlOrMeta(sourcePasteInput),
    [sourcePasteInput]
  );

  const hasSingleLineWithoutDelimiters =
    rawTagsInput.trim().length > 0 &&
    !/[\n,;<>]/.test(rawTagsInput.trim()) &&
    rawTagsInput.trim().includes(" ");

  const triggerCopy = async (key: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedAction(key);
      setTimeout(() => setCopiedAction(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const remaining = parsed.tags
      .filter((t) => t.value !== tagToRemove)
      .map((t) => t.value);
    setRawTagsInput(remaining.join(", "));
  };

  const handleTrimOverLimit = () => {
    const withinLimit = parsed.tags
      .filter((t) => !t.isOverLimit)
      .map((t) => t.value);
    setRawTagsInput(withinLimit.join(", "));
  };

  const handleSplitWordsFromTitle = () => {
    const words = rawTagsInput
      .replace(/[^\p{L}\p{N}\s-]/gu, " ")
      .split(/\s+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 1);
    setRawTagsInput(words.join(", "));
    triggerOptimizerScroll();
  };

  const handleCopySingleExtractedTag = async (tag: string) => {
    try {
      await navigator.clipboard.writeText(tag);
      setCopiedPill(tag);
      setTimeout(() => setCopiedPill(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSendExtractedToOptimizer = () => {
    if (extractedVideoTags.length === 0) return;
    setRawTagsInput(extractedVideoTags.join(", "));
    setActiveTab("optimizer");
    triggerOptimizerScroll();
  };

  const meterPercent = Math.min(
    100,
    (parsed.totalChars / MAX_YOUTUBE_TAG_CHARS) * 100
  );
  const isOver500 = parsed.totalChars > MAX_YOUTUBE_TAG_CHARS;
  const overLimitCount = parsed.tags.filter((t) => t.isOverLimit).length;
  const viewSourceUrl = videoId
    ? `view-source:https://www.youtube.com/watch?v=${videoId}`
    : "";

  return (
    <div className="space-y-6">
      {/* Workspace Mode Tabs */}
      <div className="border-b border-[#E5E7EB] pb-4">
        <div
          role="tablist"
          aria-label="YouTube tag and hashtag tools"
          className="grid w-full grid-cols-1 gap-1 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-1 sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "optimizer"}
            onClick={() => setActiveTab("optimizer")}
            className={`min-h-[44px] w-full rounded-lg px-3.5 py-2 text-center text-xs font-semibold transition-colors sm:w-auto sm:px-4 sm:text-sm ${
              activeTab === "optimizer"
                ? "bg-[#111111] text-white"
                : "text-neutral-600 hover:text-[#111111]"
            }`}
          >
            Tag &amp; Hashtag Cleaner / 500-Char Optimizer
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "extractor"}
            onClick={() => setActiveTab("extractor")}
            className={`min-h-[44px] w-full rounded-lg px-3.5 py-2 text-center text-xs font-semibold transition-colors sm:w-auto sm:px-4 sm:text-sm ${
              activeTab === "extractor"
                ? "bg-[#111111] text-white"
                : "text-neutral-600 hover:text-[#111111]"
            }`}
          >
            Extract Tags from Any Video (No-API)
          </button>
        </div>
      </div>

      {/* TAB 1: TAG & HASHTAG CLEANER / 500-CHAR OPTIMIZER */}
      {activeTab === "optimizer" && (
        <div className="space-y-6">
          {/* Input Section */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="messy-tags-input"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Paste Keywords, Video Title, or Raw Meta Tags
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {hasSingleLineWithoutDelimiters && (
                  <button
                    type="button"
                    onClick={handleSplitWordsFromTitle}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Split Title Words into Tags</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRawTagsInput(SAMPLE_TAGS_INPUT);
                    triggerOptimizerScroll();
                  }}
                  className="inline-flex min-h-[36px] items-center text-xs font-medium text-neutral-600 underline underline-offset-4 hover:text-[#111111]"
                >
                  Load sample
                </button>
                <button
                  type="button"
                  onClick={() => setRawTagsInput("")}
                  disabled={!rawTagsInput}
                  className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-neutral-600 hover:text-[#111111] disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <textarea
              id="messy-tags-input"
              rows={4}
              value={rawTagsInput}
              onChange={(e) => setRawTagsInput(e.target.value)}
              onPaste={() => triggerOptimizerScroll()}
              placeholder="Paste comma-separated keywords, messy notes, a video title, or <meta name=&quot;keywords&quot; ...> snippet..."
              className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-base leading-relaxed text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:p-4 sm:text-sm"
            />
          </div>

          <div
            ref={optimizerResultRef}
            className={`scroll-mt-24 space-y-6 rounded-xl transition-all ${
              optimizerHighlighted ? "ring-2 ring-black/20 p-2 -m-2" : ""
            }`}
          >
          {/* Live 500-Character Meter (sticky above results on mobile) */}
          <div
            className={`sticky top-16 z-20 rounded-xl border p-4 shadow-xs sm:static sm:p-5 sm:shadow-none ${
              isOver500
                ? "border-red-300 bg-red-50"
                : "border-[#E5E7EB] bg-[#F9FAFB]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-sm font-semibold text-[#111111]">
                  YouTube Studio 500-Character Tag Meter
                </h2>
                {parsed.duplicatesRemoved > 0 && (
                  <span className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                    {parsed.duplicatesRemoved} duplicate
                    {parsed.duplicatesRemoved > 1 ? "s" : ""} removed
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`font-mono text-sm font-bold ${
                    isOver500 ? "text-red-600" : "text-[#111111]"
                  }`}
                >
                  {parsed.totalChars} / {MAX_YOUTUBE_TAG_CHARS} chars
                </span>
              </div>
            </div>

            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                className={`h-full rounded-full transition-all ${
                  isOver500
                    ? "bg-red-600"
                    : parsed.totalChars >= 450
                      ? "bg-amber-500"
                      : "bg-[#111111]"
                }`}
                style={{ width: `${meterPercent}%` }}
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              {isOver500 ? (
                <p className="flex items-center gap-1.5 font-medium text-red-700">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Over limit by {parsed.totalChars - MAX_YOUTUBE_TAG_CHARS}{" "}
                    chars ({overLimitCount} red tag
                    {overLimitCount > 1 ? "s" : ""} below push the list past
                    500). Click any red tag to remove it.
                  </span>
                </p>
              ) : (
                <p className="text-neutral-600">
                  {MAX_YOUTUBE_TAG_CHARS - parsed.totalChars} characters
                  remaining across {parsed.tags.length} unique tag
                  {parsed.tags.length === 1 ? "" : "s"}.
                </p>
              )}

              {isOver500 && (
                <button
                  type="button"
                  onClick={handleTrimOverLimit}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 sm:w-auto"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Remove Over-Limit Tags</span>
                </button>
              )}
            </div>
          </div>

          {/* Two-Column Results: Tags vs Hashtags */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Formatted Tags Panel */}
            <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 lg:col-span-7">
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111111]">
                      Cleaned Tag Pills ({parsed.tags.length})
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Click any tag pill to remove it. Red pills exceed 500
                      chars.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!parsed.formattedTagsText}
                    onClick={() =>
                      triggerCopy("all-tags", parsed.formattedTagsText)
                    }
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 sm:w-auto"
                  >
                    {copiedAction === "all-tags" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied Tags!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy All Tags</span>
                      </>
                    )}
                  </button>
                </div>

                {parsed.tags.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-6 text-center text-xs text-neutral-500">
                    Enter keywords above to generate cleaned comma-separated
                    tags.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {parsed.tags.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => handleRemoveTag(tag.value)}
                        title={
                          tag.isOverLimit
                            ? `Exceeds 500-char limit (${tag.cumulativeChars} chars). Click to remove.`
                            : `Cumulative: ${tag.cumulativeChars} chars. Click to remove.`
                        }
                        className={`inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded-lg border px-3 py-1.5 text-left text-xs font-medium break-words transition-colors ${
                          tag.isOverLimit
                            ? "border-red-300 bg-red-50 text-red-800 hover:bg-red-100"
                            : "border-[#E5E7EB] bg-[#F9FAFB] text-[#111111] hover:border-[#111111]"
                        }`}
                      >
                        <span className="break-all sm:break-words">{tag.value}</span>
                        <X className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {parsed.formattedTagsText && (
                <div className="mt-5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Comma-Separated Output
                  </div>
                  <p className="break-words font-mono text-xs leading-relaxed text-neutral-700">
                    {parsed.formattedTagsText}
                  </p>
                </div>
              )}
            </div>

            {/* Generated Hashtags Panel */}
            <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5 lg:col-span-5">
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111111]">
                      Generated #Hashtags ({parsed.hashtags.length})
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Top 3 appear above your YouTube title.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={parsed.topThreeHashtags.length === 0}
                    onClick={() =>
                      triggerCopy(
                        "top-3-hashtags",
                        parsed.topThreeHashtags.join(" ")
                      )
                    }
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 sm:w-auto"
                  >
                    {copiedAction === "top-3-hashtags" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied Top 3!</span>
                      </>
                    ) : (
                      <>
                        <Hash className="h-3.5 w-3.5" />
                        <span>Copy Top 3 Hashtags</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Top 3 Above-Title Preview */}
                <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5">
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Above-Title Display Preview (Top 3)
                  </div>
                  {parsed.topThreeHashtags.length > 0 ? (
                    <div className="space-y-1">
                      <p className="flex flex-wrap gap-2 text-xs font-medium text-blue-600">
                        {parsed.topThreeHashtags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </p>
                      <p className="text-sm font-semibold text-[#111111]">
                        Your YouTube Video Title Appears Here
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-400">
                      Add tags to preview your top 3 clickable hashtags.
                    </p>
                  )}
                </div>

                {/* All Clean Hashtags */}
                {parsed.hashtags.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        All Clean Hashtags
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          triggerCopy("all-hashtags", parsed.hashtags.join(" "))
                        }
                        className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                      >
                        {copiedAction === "all-hashtags"
                          ? "Copied all!"
                          : "Copy all"}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.hashtags.map((tag, index) => (
                        <span
                          key={tag}
                          className={`rounded-md border px-2 py-1 font-mono text-xs ${
                            index < 3
                              ? "border-[#111111] bg-white font-semibold text-[#111111]"
                              : "border-[#E5E7EB] bg-white text-neutral-600"
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXTRACT TAGS FROM ANY VIDEO (NO-API BROWSER METHOD) */}
      {activeTab === "extractor" && (
        <div className="space-y-6">
          {/* Step 1: URL -> Video ID + Thumbnail + View Source */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="extractor-yt-url"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Step 1: Enter Any YouTube URL (watch?v=, youtu.be/, shorts/)
              </label>
              <button
                type="button"
                onClick={() =>
                  setVideoUrlInput("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
                }
                className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
              >
                Try sample URL
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="extractor-yt-url"
                type="text"
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                className="min-h-[44px] w-full flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-base text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:text-sm"
              />
              {videoUrlInput && (
                <button
                  type="button"
                  onClick={() => setVideoUrlInput("")}
                  className="min-h-[44px] w-full rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111111] hover:border-[#111111] sm:w-auto"
                >
                  Clear
                </button>
              )}
            </div>

            {videoUrlInput.trim() && !videoId && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Invalid YouTube URL or Video ID. Paste a standard watch,
                  youtu.be, or Shorts link.
                </span>
              </p>
            )}

            {videoId && (
              <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center">
                <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-neutral-900 sm:w-44">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                    alt={`Thumbnail for YouTube video ${videoId}`}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-neutral-500">Video ID:</span>
                    <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 font-mono font-semibold text-[#111111]">
                      {videoId}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <a
                      href={viewSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open Source View</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        triggerCopy("view-source-url", viewSourceUrl)
                      }
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111] sm:w-auto"
                    >
                      {copiedAction === "view-source-url" ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied view-source URL!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy view-source: URL</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-neutral-500">
                    If your browser blocks clicking{" "}
                    <code className="font-mono text-[#111111]">
                      view-source:
                    </code>{" "}
                    directly from a webpage, click{" "}
                    <strong>Copy view-source: URL</strong> and paste it into a
                    new tab&apos;s address bar (or press{" "}
                    <code className="font-mono">Ctrl+U</code> on the YouTube
                    video page), then copy-paste the source below.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Paste Source or <meta name="keywords"> Snippet */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="source-paste-box"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Step 2: Paste Page Source or &lt;meta name=&quot;keywords&quot;&gt;
                Snippet
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSourcePasteInput(SAMPLE_SOURCE_SNIPPET);
                    triggerExtractorScroll();
                  }}
                  className="text-xs font-medium text-neutral-600 underline underline-offset-4 hover:text-[#111111]"
                >
                  Load sample snippet
                </button>
                <button
                  type="button"
                  onClick={() => setSourcePasteInput("")}
                  disabled={!sourcePasteInput}
                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-[#111111] disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <textarea
              id="source-paste-box"
              rows={5}
              value={sourcePasteInput}
              onChange={(e) => {
                const next = e.target.value;
                setSourcePasteInput(next);
                if (
                  extractedVideoTags.length === 0 &&
                  extractTagsFromHtmlOrMeta(next).length > 0
                ) {
                  triggerExtractorScroll();
                }
              }}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text");
                if (extractTagsFromHtmlOrMeta(pasted).length > 0) {
                  triggerExtractorScroll();
                }
              }}
              placeholder='Paste the full YouTube page source (Ctrl+A, Ctrl+C from view-source) or a <meta name="keywords" content="..."> tag here...'
              className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-white p-3.5 font-mono text-base leading-relaxed text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:p-4 sm:text-xs"
            />
          </div>

          {/* Extracted Hidden Tags Output */}
          <div
            ref={extractorResultRef}
            className={`min-w-0 scroll-mt-24 rounded-xl border border-[#E5E7EB] bg-white p-4 transition-all sm:p-5 ${
              extractorHighlighted ? "ring-2 ring-black/20" : ""
            }`}
          >
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Extracted Video Tags ({extractedVideoTags.length})
                </h3>
                <p className="text-xs text-neutral-500">
                  Click any tag pill to copy it individually, or send all tags
                  to the 500-char optimizer.
                </p>
              </div>

              {extractedVideoTags.length > 0 && (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={() =>
                      triggerCopy(
                        "extracted-all",
                        extractedVideoTags.join(", ")
                      )
                    }
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111] sm:w-auto"
                  >
                    {copiedAction === "extracted-all" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy All Extracted</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSendExtractedToOptimizer}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
                  >
                    <span>Optimize in 500-Char Tab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {extractedVideoTags.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-6 text-center text-xs text-neutral-500">
                {sourcePasteInput.trim()
                  ? 'No <meta name="keywords"> or "keywords":[...] tags were found in the pasted text.'
                  : "Paste YouTube HTML source or a meta keywords snippet above to list every hidden tag as clickable pills."}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {extractedVideoTags.map((tag) => {
                  const isJustCopied = copiedPill === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleCopySingleExtractedTag(tag)}
                      className={`inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors ${
                        isJustCopied
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#E5E7EB] bg-[#F9FAFB] text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      <span className="break-all sm:break-words">{tag}</span>
                      {isJustCopied ? (
                        <Check className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0 opacity-45" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
