"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  Check,
  CheckCircle2,
  Copy,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAutoScrollToResult } from "@/hooks/useAutoScrollToResult";

interface ParsedChapter {
  id: string;
  seconds: number;
  normalizedTime: string;
  title: string;
  hasHours: boolean;
  spacingError: string | null;
}

const SAMPLE_NOTES = `1:5 - Lighting & Microphone Setup
0:0 Intro & Overview
2:10 Core Workflow Demo
2:16 Quick Keyboard Shortcut (Too close!)
05:40 Exporting & Final Checklist`;

function formatSeconds(totalSeconds: number, forceHours: boolean): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");

  if (hrs > 0 || forceHours) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

function parseTimestampMatch(raw: string): {
  seconds: number;
  hasHours: boolean;
} | null {
  const parts = raw.split(":").map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;

  if (parts.length === 2) {
    const [m, s] = parts;
    if (s > 59) return null;
    return { seconds: m * 60 + s, hasHours: false };
  }

  if (parts.length === 3) {
    const [h, m, s] = parts;
    if (m > 59 || s > 59) return null;
    return { seconds: h * 3600 + m * 60 + s, hasHours: true };
  }

  return null;
}

function parseAndFormatChapters(rawInput: string): {
  chapters: ParsedChapter[];
  ignoredLines: string[];
  startsAtZero: boolean;
  hasMinimumThree: boolean;
  hasSpacingErrors: boolean;
  formattedText: string;
} {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const rawParsed: Array<{
    seconds: number;
    hasHours: boolean;
    title: string;
  }> = [];
  const ignoredLines: string[] = [];

  // Match timestamps at start (optionally wrapped in [] or ()) or at end of line
  const leadingTsRegex =
    /^[\[(]?\s*(\d{1,3}:\d{1,2}(?::\d{1,2})?)\s*[\])]?(?:[\s\-–—:|]+(.*))?$/;
  const trailingTsRegex =
    /^(.*?)[\s\-–—:|]+[\[(]?\s*(\d{1,3}:\d{1,2}(?::\d{1,2})?)\s*[\])]?$/;

  for (const line of lines) {
    let matchedTs: string | null = null;
    let rawTitle = "";

    const leadingMatch = line.match(leadingTsRegex);
    if (leadingMatch) {
      matchedTs = leadingMatch[1];
      rawTitle = (leadingMatch[2] ?? "").trim();
    } else {
      const trailingMatch = line.match(trailingTsRegex);
      if (trailingMatch) {
        matchedTs = trailingMatch[2];
        rawTitle = (trailingMatch[1] ?? "").trim();
      }
    }

    if (!matchedTs) {
      ignoredLines.push(line);
      continue;
    }

    const parsed = parseTimestampMatch(matchedTs);
    if (!parsed) {
      ignoredLines.push(line);
      continue;
    }

    const cleanedTitle = rawTitle
      .replace(/^[\-–—:|.\s]+/, "")
      .replace(/\s+/g, " ")
      .trim();

    rawParsed.push({
      seconds: parsed.seconds,
      hasHours: parsed.hasHours,
      title: cleanedTitle || "Untitled Chapter",
    });
  }

  // Sort chronologically
  rawParsed.sort((a, b) => a.seconds - b.seconds);

  const anyHasHours = rawParsed.some((c) => c.seconds >= 3600 || c.hasHours);

  const chapters: ParsedChapter[] = rawParsed.map((item, index) => {
    let spacingError: string | null = null;

    if (index > 0) {
      const prev = rawParsed[index - 1];
      const diff = item.seconds - prev.seconds;
      if (diff === 0) {
        spacingError = "Duplicate timestamp (0s gap)";
      } else if (diff < 10) {
        spacingError = `Only ${diff}s after previous chapter (min 10s required)`;
      }
    }

    return {
      id: `${index}-${item.seconds}-${item.title}`,
      seconds: item.seconds,
      normalizedTime: formatSeconds(item.seconds, anyHasHours),
      title: item.title,
      hasHours: anyHasHours,
      spacingError,
    };
  });

  const startsAtZero = chapters.length > 0 && chapters[0].seconds === 0;
  const hasMinimumThree = chapters.length >= 3;
  const hasSpacingErrors = chapters.some((c) => c.spacingError !== null);
  const formattedText = chapters
    .map((c) => `${c.normalizedTime} ${c.title}`)
    .join("\n");

  return {
    chapters,
    ignoredLines,
    startsAtZero,
    hasMinimumThree,
    hasSpacingErrors,
    formattedText,
  };
}

export function ChapterFormatterTool() {
  const [rawInput, setRawInput] = useState<string>(SAMPLE_NOTES);
  const [copied, setCopied] = useState(false);
  const { resultRef, isHighlighted, triggerScrollToResult } =
    useAutoScrollToResult<HTMLDivElement>();

  const result = useMemo(() => parseAndFormatChapters(rawInput), [rawInput]);

  const allRulesPass =
    result.chapters.length > 0 &&
    result.startsAtZero &&
    result.hasMinimumThree &&
    !result.hasSpacingErrors;

  const handleAutoFixZero = () => {
    if (result.startsAtZero) return;
    const prefix = "00:00 Intro";
    setRawInput((prev) => (prev.trim() ? `${prefix}\n${prev}` : prefix));
    triggerScrollToResult({ maxWidth: 1024 });
  };

  const handleCopy = async () => {
    if (!result.formattedText) return;
    try {
      await navigator.clipboard.writeText(result.formattedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6">
      {/* Validation Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Rule 1: 00:00 Start */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
              result.chapters.length === 0
                ? "border-[#E5E7EB] bg-white text-neutral-500"
                : result.startsAtZero
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {result.startsAtZero ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            <span>Starts at 00:00</span>
          </span>

          {/* Rule 2: 3+ Chapters */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
              result.chapters.length === 0
                ? "border-[#E5E7EB] bg-white text-neutral-500"
                : result.hasMinimumThree
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {result.hasMinimumThree ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            <span>3+ timestamps ({result.chapters.length} found)</span>
          </span>

          {/* Rule 3: 10s Spacing */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
              result.chapters.length === 0
                ? "border-[#E5E7EB] bg-white text-neutral-500"
                : !result.hasSpacingErrors
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {!result.hasSpacingErrors && result.chapters.length > 0 ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            <span>10s+ minimum gap</span>
          </span>
        </div>

        {/* Auto-fix 00:00 Button */}
        {result.chapters.length > 0 && !result.startsAtZero && (
          <button
            type="button"
            onClick={handleAutoFixZero}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Auto-fix 00:00</span>
          </button>
        )}

        {allRulesPass && (
          <span className="rounded-lg bg-[#111111] px-2.5 py-1 text-xs font-semibold text-white">
            YouTube Ready
          </span>
        )}
      </div>

      {/* Two-Pane Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Input Pane */}
        <div className="flex min-w-0 flex-col space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="rough-chapters-input"
              className="text-xs font-semibold uppercase tracking-wider text-neutral-500"
            >
              Rough Timestamps &amp; Notes
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setRawInput(SAMPLE_NOTES);
                  triggerScrollToResult({ maxWidth: 1024 });
                }}
                className="inline-flex min-h-[36px] items-center text-xs font-medium text-neutral-600 underline underline-offset-4 hover:text-[#111111]"
              >
                Load sample
              </button>
              <button
                type="button"
                onClick={() => setRawInput("")}
                className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-neutral-600 hover:text-[#111111]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <textarea
            id="rough-chapters-input"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            onPaste={() => triggerScrollToResult({ maxWidth: 1024 })}
            rows={11}
            placeholder={"0:0 Intro\n1:5 - Setup\n03:20 Main Walkthrough"}
            className="w-full flex-1 resize-y rounded-xl border border-[#E5E7EB] bg-white p-3.5 font-mono text-base leading-relaxed text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:p-4 sm:text-sm"
          />

          {result.chapters.length > 0 && (
            <button
              type="button"
              onClick={() => triggerScrollToResult()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111] lg:hidden"
            >
              <span>Jump to Formatted Output</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          )}

          {result.ignoredLines.length > 0 && (
            <p className="text-xs text-neutral-500">
              Ignored {result.ignoredLines.length} line
              {result.ignoredLines.length > 1 ? "s" : ""} without valid
              timestamps.
            </p>
          )}
        </div>

        {/* Right Output Pane */}
        <div
          ref={resultRef}
          className={`flex min-w-0 scroll-mt-24 flex-col space-y-2.5 rounded-xl transition-all ${
            isHighlighted ? "ring-2 ring-black/20 p-2 -m-2" : ""
          }`}
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Formatted YouTube Chapters
            </span>
            <button
              type="button"
              disabled={!result.formattedText}
              onClick={handleCopy}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 sm:w-auto"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Formatted Chapters</span>
                </>
              )}
            </button>
          </div>

          <div className="min-w-0 flex-1 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3.5 sm:p-4">
            {result.chapters.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Paste timestamps like <code className="font-mono">0:0</code> or{" "}
                <code className="font-mono">1:5 Setup</code> on the left to
                generate clean chapters.
              </p>
            ) : (
              <ul className="space-y-2">
                {result.chapters.map((chapter, idx) => {
                  const isZeroError = idx === 0 && chapter.seconds !== 0;
                  const hasIssue = Boolean(chapter.spacingError) || isZeroError;

                  return (
                    <li
                      key={chapter.id}
                      className={`rounded-lg border px-3 py-2 text-sm ${
                        hasIssue
                          ? "border-red-300 bg-red-50 text-red-950"
                          : "border-[#E5E7EB] bg-white text-[#111111]"
                      }`}
                    >
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5 font-mono">
                        <span className="shrink-0 font-semibold">
                          {chapter.normalizedTime}
                        </span>
                        <span className="min-w-0 break-words font-sans">
                          {chapter.title}
                        </span>
                      </div>

                      {isZeroError && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            First chapter must start at 00:00 for YouTube to
                            enable chapters.
                          </span>
                        </p>
                      )}

                      {chapter.spacingError && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>{chapter.spacingError}</span>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {result.formattedText && (
            <div className="min-w-0 rounded-lg border border-[#E5E7EB] bg-white p-3">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Plain Text Output
              </div>
              <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-neutral-700">
                {result.formattedText}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
