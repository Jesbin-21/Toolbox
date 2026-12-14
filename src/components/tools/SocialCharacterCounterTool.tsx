"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Hash,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAutoScrollToResult } from "@/hooks/useAutoScrollToResult";

const SAMPLE_TEXT = `I Rebuilt My Entire Creator Workflow Using Zero-Upload Browser Tools

In this walkthrough, I test safe-zone overlays for YouTube Shorts, check mobile title cutoffs, and clean up messy description chapters without leaving the browser.

#YouTubeTips #CreatorWorkflow #ContentCreation #Shorts`;

function truncateWithEllipsis(text: string, limit: number): {
  visible: string;
  isTruncated: boolean;
} {
  const normalized = text.replace(/\r?\n+/g, " ").trim();
  if (normalized.length <= limit) {
    return { visible: normalized, isTruncated: false };
  }
  return {
    visible: normalized.slice(0, limit).trimEnd(),
    isTruncated: true,
  };
}

export function SocialCharacterCounterTool() {
  const [text, setText] = useState<string>(SAMPLE_TEXT);
  const [copied, setCopied] = useState(false);
  const { resultRef, isHighlighted, triggerScrollToResult } =
    useAutoScrollToResult<HTMLDivElement>();

  const stats = useMemo(() => {
    const charCount = text.length;
    const trimmed = text.trim();
    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
    const lineCount = text ? text.split(/\r?\n/).length : 0;
    const hashtagMatches = text.match(/(^|\s)#[\p{L}\p{N}_]+/gu) ?? [];
    const hashtagCount = hashtagMatches.length;

    return {
      charCount,
      wordCount,
      lineCount,
      hashtagCount,
    };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleRemoveExtraLineBreaks = () => {
    setText((prev) =>
      prev
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    );
    triggerScrollToResult({ maxWidth: 768 });
  };

  // 1. YouTube Title: 100 max, 60 mobile cutoff
  const ytTitlePct = Math.min(100, (stats.charCount / 100) * 100);
  const ytTitlePreview = truncateWithEllipsis(text, 60);

  // 2. YouTube Description: 5000 max, 150 above "Show more"
  const ytDescPct = Math.min(100, (stats.charCount / 5000) * 100);
  const ytDescPreview = truncateWithEllipsis(text, 150);

  // 3. Instagram Caption: 2200 max, 125 before "... more"
  const igPct = Math.min(100, (stats.charCount / 2200) * 100);
  const igPreview = truncateWithEllipsis(text, 125);
  const hashtagWarning = stats.hashtagCount > 30;

  // 4. X / Twitter Post: 280 max
  const xPct = Math.min(100, (stats.charCount / 280) * 100);
  const xRemaining = 280 - stats.charCount;
  const xPreview = truncateWithEllipsis(text, 280);

  return (
    <div className="space-y-6">
      {/* Main Input & Quick Actions */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600">
            <span>
              <strong className="font-mono text-[#111111]">
                {stats.charCount.toLocaleString()}
              </strong>{" "}
              characters
            </span>
            <span>
              <strong className="font-mono text-[#111111]">
                {stats.wordCount.toLocaleString()}
              </strong>{" "}
              words
            </span>
            <span>
              <strong className="font-mono text-[#111111]">
                {stats.lineCount.toLocaleString()}
              </strong>{" "}
              lines
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium ${
                hashtagWarning
                  ? "bg-red-50 text-red-700"
                  : "bg-[#F9FAFB] text-neutral-700"
              }`}
            >
              <Hash className="h-3 w-3" />
              <span className="font-mono">{stats.hashtagCount}</span>
              <span>hashtags</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRemoveExtraLineBreaks}
              disabled={!text}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111] disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Remove Extra Line Breaks</span>
            </button>

            <button
              type="button"
              onClick={() => setText("")}
              disabled={!text}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111] disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          aria-label="Draft title, caption, or social post text"
          placeholder="Start typing or paste your video title, YouTube description, Instagram caption, or X post..."
          className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-base leading-relaxed text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:p-4 sm:text-sm"
        />
      </div>

      {/* Platform Meters & Truncation Previews */}
      <div
        ref={resultRef}
        className={`grid scroll-mt-24 grid-cols-1 gap-5 rounded-xl transition-all sm:grid-cols-2 ${
          isHighlighted ? "ring-2 ring-black/20 p-2 -m-2" : ""
        }`}
      >
        {/* 1. YouTube Title */}
        <article className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">
                YouTube Title
              </h2>
              <p className="text-xs text-neutral-500">
                Mobile truncates at 60 chars • Max 100 chars
              </p>
            </div>
            <span
              className={`font-mono text-sm font-semibold ${
                stats.charCount > 100
                  ? "text-red-600"
                  : stats.charCount > 60
                    ? "text-amber-700"
                    : "text-[#111111]"
              }`}
            >
              {stats.charCount} / 100
            </span>
          </div>

          {/* Progress Bar with 60-char marker */}
          <div className="relative mt-3 h-2.5 w-full rounded-full bg-[#E5E7EB]">
            <div
              className={`h-full rounded-full transition-all ${
                stats.charCount > 100
                  ? "bg-red-600"
                  : stats.charCount > 60
                    ? "bg-amber-500"
                    : "bg-[#111111]"
              }`}
              style={{ width: `${ytTitlePct}%` }}
            />
            {/* Vertical Marker at 60% (60/100) */}
            <div
              title="60-character mobile truncation marker"
              className="absolute -top-1 bottom-0 left-[60%] h-4.5 w-0.5 bg-[#111111]"
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-medium text-neutral-500">
            <span>0</span>
            <span className="pl-[16%] text-[#111111]">
              60 (Mobile Cutoff)
            </span>
            <span>100</span>
          </div>

          {/* Live Truncated Preview */}
          <div className="mt-4 rounded-lg border border-[#E5E7EB] bg-white p-3">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Mobile Search Preview
            </div>
            <p className="text-sm font-medium text-[#111111]">
              {ytTitlePreview.visible || (
                <span className="text-neutral-400">
                  Your title preview appears here...
                </span>
              )}
              {ytTitlePreview.isTruncated && (
                <span className="font-semibold text-amber-700">...</span>
              )}
            </p>
          </div>
        </article>

        {/* 2. YouTube Description */}
        <article className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">
                YouTube Description
              </h2>
              <p className="text-xs text-neutral-500">
                First 150 chars above &ldquo;Show more&rdquo; • Max 5,000 chars
              </p>
            </div>
            <span
              className={`font-mono text-sm font-semibold ${
                stats.charCount > 5000 ? "text-red-600" : "text-[#111111]"
              }`}
            >
              {stats.charCount.toLocaleString()} / 5,000
            </span>
          </div>

          <div className="relative mt-3 h-2.5 w-full rounded-full bg-[#E5E7EB]">
            <div
              className={`h-full rounded-full transition-all ${
                stats.charCount > 5000 ? "bg-red-600" : "bg-[#111111]"
              }`}
              style={{ width: `${ytDescPct}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-medium text-neutral-500">
            <span>
              {Math.min(stats.charCount, 150)} / 150 above fold
            </span>
            <span>5,000 max</span>
          </div>

          <div className="mt-4 rounded-lg border border-[#E5E7EB] bg-white p-3">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Above &ldquo;Show more&rdquo; Fold
            </div>
            <p className="text-xs leading-relaxed text-[#111111]">
              {ytDescPreview.visible || (
                <span className="text-neutral-400">
                  First 150 characters visible before expanding...
                </span>
              )}
              {ytDescPreview.isTruncated && (
                <span className="font-semibold text-neutral-500">
                  {" "}
                  ...more
                </span>
              )}
            </p>
          </div>
        </article>

        {/* 3. Instagram Caption */}
        <article className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">
                Instagram Caption
              </h2>
              <p className="text-xs text-neutral-500">
                Truncates at 125 chars before &ldquo;more&rdquo; • Max 2,200
              </p>
            </div>
            <span
              className={`font-mono text-sm font-semibold ${
                stats.charCount > 2200 ? "text-red-600" : "text-[#111111]"
              }`}
            >
              {stats.charCount.toLocaleString()} / 2,200
            </span>
          </div>

          <div className="relative mt-3 h-2.5 w-full rounded-full bg-[#E5E7EB]">
            <div
              className={`h-full rounded-full transition-all ${
                stats.charCount > 2200 ? "bg-red-600" : "bg-[#111111]"
              }`}
              style={{ width: `${igPct}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-neutral-500">
              Hashtags:{" "}
              <strong
                className={`font-mono ${
                  hashtagWarning ? "text-red-600" : "text-[#111111]"
                }`}
              >
                {stats.hashtagCount} / 30
              </strong>
            </span>
            {hashtagWarning && (
              <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                <AlertTriangle className="h-3 w-3" />
                <span>Over 30 hashtag limit</span>
              </span>
            )}
          </div>

          <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-white p-3">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Feed Caption Cutoff (125 chars)
            </div>
            <p className="text-xs leading-relaxed text-[#111111]">
              {igPreview.visible || (
                <span className="text-neutral-400">
                  First 125 characters visible in feed...
                </span>
              )}
              {igPreview.isTruncated && (
                <span className="font-semibold text-neutral-500">... more</span>
              )}
            </p>
          </div>
        </article>

        {/* 4. X / Twitter Post */}
        <article className="min-w-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">
                X / Twitter Post
              </h2>
              <p className="text-xs text-neutral-500">
                Standard post limit • Max 280 chars
              </p>
            </div>
            <span
              className={`font-mono text-sm font-semibold ${
                xRemaining < 0 ? "text-red-600" : "text-[#111111]"
              }`}
            >
              {stats.charCount} / 280
            </span>
          </div>

          <div className="relative mt-3 h-2.5 w-full rounded-full bg-[#E5E7EB]">
            <div
              className={`h-full rounded-full transition-all ${
                xRemaining < 0
                  ? "bg-red-600"
                  : xRemaining <= 20
                    ? "bg-amber-500"
                    : "bg-[#111111]"
              }`}
              style={{ width: `${xPct}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span
              className={
                xRemaining < 0
                  ? "font-semibold text-red-600"
                  : "text-neutral-500"
              }
            >
              {xRemaining >= 0
                ? `${xRemaining} characters remaining`
                : `${Math.abs(xRemaining)} characters over limit`}
            </span>
          </div>

          <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-white p-3">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              280-Char Window Preview
            </div>
            <p className="text-xs leading-relaxed text-[#111111]">
              {xPreview.visible || (
                <span className="text-neutral-400">
                  Your X / Twitter post preview...
                </span>
              )}
              {xPreview.isTruncated && (
                <span className="font-semibold text-red-600">
                  {" "}
                  [+over 280 limit]
                </span>
              )}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
