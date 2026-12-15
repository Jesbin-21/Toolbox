"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Moon,
  Sun,
  Upload,
} from "lucide-react";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { useAutoScrollToResult } from "@/hooks/useAutoScrollToResult";
import { SITE_NAME } from "@/config/site";

type ActiveTab = "grabber" | "previewer";
type FeedTheme = "light" | "dark";
type CardSlot = 0 | 1 | 2;

interface ThumbnailVariant {
  key: "maxresdefault" | "sddefault" | "hqdefault";
  label: string;
  expectedDimensions: string;
  filename: string;
}

const THUMBNAIL_VARIANTS: ThumbnailVariant[] = [
  {
    key: "maxresdefault",
    label: "HD (Max Resolution)",
    expectedDimensions: "1280 × 720",
    filename: "maxresdefault.jpg",
  },
  {
    key: "sddefault",
    label: "SD (Standard Definition)",
    expectedDimensions: "640 × 480",
    filename: "sddefault.jpg",
  },
  {
    key: "hqdefault",
    label: "HQ (High Quality)",
    expectedDimensions: "480 × 360",
    filename: "hqdefault.jpg",
  },
];

const SAMPLE_VIDEO_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

function DummyThumbnailSvg({
  accent,
  title,
  badge,
}: {
  accent: string;
  title: string;
  badge: string;
}) {
  return (
    <svg
      viewBox="0 0 1280 720"
      className="h-full w-full object-cover"
      role="img"
      aria-label={title}
    >
      <rect width="1280" height="720" fill="#18181B" />
      <rect x="64" y="64" width="1152" height="592" rx="28" fill="#27272A" />
      <circle cx="960" cy="360" r="190" fill={accent} fillOpacity="0.22" />
      <circle cx="960" cy="360" r="110" fill={accent} />
      <rect x="120" y="150" width="220" height="48" rx="12" fill={accent} />
      <text
        x="230"
        y="183"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="26"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {badge}
      </text>
      <text
        x="120"
        y="320"
        fill="#FFFFFF"
        fontSize="64"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        {title}
      </text>
      <rect x="120" y="380" width="520" height="22" rx="11" fill="#52525B" />
      <rect x="120" y="424" width="380" height="22" rx="11" fill="#3F3F46" />
    </svg>
  );
}

export function ThumbnailGrabberTool() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("grabber");
  const {
    resultRef: grabberResultRef,
    isHighlighted: grabberHighlighted,
    triggerScrollToResult: triggerGrabberScroll,
  } = useAutoScrollToResult<HTMLDivElement>();
  const {
    resultRef: feedResultRef,
    isHighlighted: feedHighlighted,
    triggerScrollToResult: triggerFeedScroll,
  } = useAutoScrollToResult<HTMLDivElement>();

  // Grabber State
  const [urlInput, setUrlInput] = useState("");
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadFallbackMsg, setDownloadFallbackMsg] = useState<string | null>(
    null
  );
  const [detectedSizes, setDetectedSizes] = useState<
    Record<string, { w: number; h: number }>
  >({});

  // Feed Previewer State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedTheme, setFeedTheme] = useState<FeedTheme>("light");
  const [customThumbSrc, setCustomThumbSrc] = useState<string | null>(null);
  const [testTitle, setTestTitle] = useState(
    "I Tested Every Creator Workflow in 24 Hours (Real Results)"
  );
  const [channelName, setChannelName] = useState(`${SITE_NAME} Studio`);
  const [duration, setDuration] = useState("14:22");
  const [viewsMeta, setViewsMeta] = useState("48K views • 3 hours ago");
  const [cardSlot, setCardSlot] = useState<CardSlot>(0);

  const videoId = useMemo(() => extractYouTubeVideoId(urlInput), [urlInput]);

  const handleUrlChange = (value: string) => {
    const nextId = extractYouTubeVideoId(value);
    const shouldScroll = Boolean(nextId && nextId !== videoId);
    setUrlInput(value);
    setDetectedSizes({});
    setDownloadFallbackMsg(null);
    if (shouldScroll) {
      triggerGrabberScroll();
    }
  };

  const handleDownloadThumbnail = async (
    variant: ThumbnailVariant,
    imageUrl: string
  ) => {
    if (!videoId) return;
    setDownloadingKey(variant.key);
    setDownloadFallbackMsg(null);

    try {
      const response = await fetch(imageUrl, { mode: "cors" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `youtube-${videoId}-${variant.filename}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(imageUrl, "_blank", "noopener,noreferrer");
      setDownloadFallbackMsg(
        "Direct blob download was blocked by your browser or network—opened the image in a new tab instead."
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleCopyUrl = async (key: string, imageUrl: string) => {
    try {
      await navigator.clipboard.writeText(imageUrl);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures silently
    }
  };

  const handleFeedImageUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomThumbSrc(reader.result as string);
      triggerFeedScroll();
    };
    reader.readAsDataURL(file);
  };

  const handleSendToPreviewer = (imageUrl: string) => {
    setCustomThumbSrc(imageUrl);
    setActiveTab("previewer");
    triggerFeedScroll();
  };

  const feedCards = useMemo(() => {
    const userCard = {
      id: "user-card",
      isUser: true,
      title: testTitle.trim() || "Untitled Video Preview",
      channel: channelName.trim() || "Your Channel",
      meta: viewsMeta.trim() || "12K views • 1 hour ago",
      duration: duration.trim() || "10:00",
      initials: (channelName.trim()[0] || "Y").toUpperCase(),
    };

    const dummyA = {
      id: "dummy-a",
      isUser: false,
      title: "How Minimalist Setups Improve Daily Editing Focus",
      channel: "Studio Craft",
      meta: "184K views • 2 days ago",
      duration: "11:08",
      initials: "S",
      accent: "#2563EB",
      svgTitle: "DESK SETUP",
      svgBadge: "WORKFLOW",
    };

    const dummyB = {
      id: "dummy-b",
      isUser: false,
      title: "Audio Mixing Basics: Crisp Dialogue in 5 Minutes",
      channel: "SoundLab Daily",
      meta: "92K views • 1 week ago",
      duration: "08:45",
      initials: "A",
      accent: "#16A34A",
      svgTitle: "CLEAN AUDIO",
      svgBadge: "TUTORIAL",
    };

    const list = [dummyA, dummyB];
    list.splice(cardSlot, 0, userCard as typeof dummyA);
    return list;
  }, [cardSlot, channelName, duration, testTitle, viewsMeta]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-col gap-3 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="YouTube thumbnail modes"
          className="grid w-full grid-cols-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-1 sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "grabber"}
            onClick={() => setActiveTab("grabber")}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
              activeTab === "grabber"
                ? "bg-[#111111] text-white"
                : "text-neutral-600 hover:text-[#111111]"
            }`}
          >
            Thumbnail Grabber
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "previewer"}
            onClick={() => setActiveTab("previewer")}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
              activeTab === "previewer"
                ? "bg-[#111111] text-white"
                : "text-neutral-600 hover:text-[#111111]"
            }`}
          >
            Feed Previewer
          </button>
        </div>

        {activeTab === "previewer" && (
          <div className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-1 sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setFeedTheme("light")}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                feedTheme === "light"
                  ? "bg-white text-[#111111] shadow-xs"
                  : "text-neutral-600 hover:text-[#111111]"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setFeedTheme("dark")}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                feedTheme === "dark"
                  ? "bg-[#111111] text-white"
                  : "text-neutral-600 hover:text-[#111111]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark Mode</span>
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: THUMBNAIL GRABBER */}
      {activeTab === "grabber" && (
        <div className="space-y-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="yt-url-input"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Paste YouTube Video, Shorts, or youtu.be Link
              </label>
              <button
                type="button"
                onClick={() => handleUrlChange(SAMPLE_VIDEO_URL)}
                className="inline-flex min-h-[36px] items-center text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
              >
                Try sample URL
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUrlChange(urlInput);
                if (extractYouTubeVideoId(urlInput)) {
                  triggerGrabberScroll();
                }
              }}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                id="yt-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                className="min-h-[44px] w-full flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-base text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] w-full shrink-0 rounded-xl bg-[#111111] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
              >
                Grab Thumbnails
              </button>
              {urlInput && (
                <button
                  type="button"
                  onClick={() => handleUrlChange("")}
                  className="min-h-[44px] w-full shrink-0 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 text-sm font-medium text-[#111111] hover:border-[#111111] sm:w-auto"
                >
                  Clear
                </button>
              )}
            </form>

            {urlInput.trim() && !videoId && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  Could not find a valid 11-character YouTube Video ID. Check
                  your link format.
                </span>
              </p>
            )}

            {videoId && (
              <p className="mt-2.5 text-xs text-neutral-600">
                Extracted Video ID:{" "}
                <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-0.5 font-mono font-semibold text-[#111111]">
                  {videoId}
                </span>
              </p>
            )}
          </div>

          {downloadFallbackMsg && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              {downloadFallbackMsg}
            </div>
          )}

          {videoId ? (
            <div
              ref={grabberResultRef}
              className={`grid scroll-mt-24 grid-cols-1 gap-5 rounded-xl transition-all md:grid-cols-3 ${
                grabberHighlighted ? "ring-2 ring-black/20" : ""
              }`}
            >
              {THUMBNAIL_VARIANTS.map((variant) => {
                const imageUrl = `https://i.ytimg.com/vi/${videoId}/${variant.filename}`;
                const actualSize = detectedSizes[variant.key];
                const isPlaceholderFallback =
                  actualSize && actualSize.w === 120 && actualSize.h === 90;

                return (
                  <div
                    key={variant.key}
                    className="flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]"
                  >
                    <div>
                      <div className="relative aspect-video w-full overflow-hidden border-b border-[#E5E7EB] bg-neutral-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt={`${variant.label} thumbnail for ${videoId}`}
                          className="h-full w-full object-cover"
                          onLoad={(e) => {
                            const img = e.currentTarget;
                            setDetectedSizes((prev) => ({
                              ...prev,
                              [variant.key]: {
                                w: img.naturalWidth,
                                h: img.naturalHeight,
                              },
                            }));
                          }}
                        />
                      </div>

                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-sm font-semibold text-[#111111]">
                            {variant.label}
                          </h2>
                          <span className="shrink-0 rounded border border-[#E5E7EB] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#111111]">
                            {variant.expectedDimensions}
                          </span>
                        </div>

                        <p className="mt-1 font-mono text-xs text-neutral-500">
                          {variant.filename}
                          {actualSize
                            ? ` • Loaded ${actualSize.w}×${actualSize.h}`
                            : ""}
                        </p>

                        {isPlaceholderFallback && (
                          <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
                            YouTube returned a 120×90 placeholder — this video
                            does not have an HD {variant.filename}. Use SD or HQ
                            instead.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-[#E5E7EB] bg-white p-3.5">
                      <button
                        type="button"
                        disabled={downloadingKey === variant.key}
                        onClick={() =>
                          handleDownloadThumbnail(variant, imageUrl)
                        }
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>
                          {downloadingKey === variant.key
                            ? "Downloading..."
                            : "Download Image"}
                        </span>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(variant.key, imageUrl)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                        >
                          {copiedKey === variant.key ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy URL</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSendToPreviewer(imageUrl)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Test in Feed</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-8 text-center">
              <p className="text-sm font-medium text-[#111111]">
                Paste any YouTube URL above to grab HD, SD, and HQ thumbnails.
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Supports standard watch links, Shorts, youtu.be short links,
                live streams, and embed URLs.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FEED PREVIEWER */}
      {activeTab === "previewer" && (
        <div className="space-y-6">
          {/* Controls */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="feed-title-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Video Title
              </label>
              <input
                id="feed-title-input"
                type="text"
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                maxLength={100}
                className="min-h-[44px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base text-[#111111] focus:border-[#111111] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="feed-channel-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Channel Name
              </label>
              <input
                id="feed-channel-input"
                type="text"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base text-[#111111] focus:border-[#111111] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="feed-duration-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Timestamp Badge
              </label>
              <input
                id="feed-duration-input"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="14:22"
                className="min-h-[44px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 font-mono text-base text-[#111111] focus:border-[#111111] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="feed-views-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                Views &amp; Timestamp Metadata
              </label>
              <input
                id="feed-views-input"
                type="text"
                value={viewsMeta}
                onChange={(e) => setViewsMeta(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-base text-[#111111] focus:border-[#111111] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Position in Feed
              </span>
              <div className="grid min-h-[44px] grid-cols-3 gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1">
                {([0, 1, 2] as CardSlot[]).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setCardSlot(slot)}
                    className={`min-h-[36px] rounded-md text-xs font-semibold ${
                      cardSlot === slot
                        ? "bg-[#111111] text-white"
                        : "text-neutral-600 hover:text-[#111111]"
                    }`}
                  >
                    #{slot + 1}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Custom Thumbnail
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3 text-xs font-semibold text-white hover:opacity-90"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{customThumbSrc ? "Replace" : "Upload 16:9"}</span>
                </button>
                {customThumbSrc && (
                  <button
                    type="button"
                    onClick={() => setCustomThumbSrc(null)}
                    className="min-h-[44px] rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-neutral-700 hover:border-[#111111]"
                  >
                    Reset
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFeedImageUpload(file);
                }}
              />
            </div>
          </div>

          {/* Realistic YouTube Home Feed Canvas */}
          <div
            ref={feedResultRef}
            className={`w-full min-w-0 scroll-mt-24 overflow-hidden rounded-xl border p-4 transition-all sm:p-6 ${
              feedTheme === "dark"
                ? "border-neutral-800 bg-[#0F0F0F] text-[#F1F1F1]"
                : "border-[#E5E7EB] bg-white text-[#0F0F0F]"
            } ${feedHighlighted ? "ring-2 ring-black/20" : ""}`}
          >
            <div className="mb-4 flex flex-col gap-1 text-xs sm:flex-row sm:items-center sm:justify-between">
              <span
                className={
                  feedTheme === "dark" ? "text-neutral-400" : "text-neutral-500"
                }
              >
                YouTube Home Feed Simulation ({feedTheme === "dark" ? "Dark" : "Light"} Theme)
              </span>
              <span
                className={
                  feedTheme === "dark" ? "text-neutral-400" : "text-neutral-500"
                }
              >
                2-line title clamp active
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {feedCards.map((card) => (
                <article key={card.id} className="group min-w-0 space-y-3">
                  {/* 16:9 Thumbnail Frame */}
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-900">
                    {card.isUser ? (
                      customThumbSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={customThumbSrc}
                          alt="Custom thumbnail preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-neutral-900 p-4 text-center text-white">
                          <span className="rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider">
                            Your Thumbnail
                          </span>
                          <p className="mt-2 text-xs text-neutral-300">
                            Upload a 1280×720 image above to test contrast
                          </p>
                        </div>
                      )
                    ) : (
                      <DummyThumbnailSvg
                        accent={card.accent}
                        title={card.svgTitle}
                        badge={card.svgBadge}
                      />
                    )}

                    {/* Video Duration Pill */}
                    <span className="absolute right-2 bottom-2 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {card.duration}
                    </span>
                  </div>

                  {/* Metadata Row */}
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        card.isUser
                          ? "bg-[#111111] text-white ring-2 ring-neutral-400/30"
                          : feedTheme === "dark"
                            ? "bg-neutral-800 text-neutral-200"
                            : "bg-neutral-200 text-neutral-700"
                      }`}
                    >
                      {card.initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`line-clamp-2 text-sm font-semibold leading-snug ${
                          feedTheme === "dark"
                            ? "text-[#F1F1F1]"
                            : "text-[#0F0F0F]"
                        }`}
                      >
                        {card.title}
                      </h3>
                      <p
                        className={`mt-1 truncate text-xs ${
                          feedTheme === "dark"
                            ? "text-[#AAAAAA]"
                            : "text-[#606060]"
                        }`}
                      >
                        {card.channel}
                      </p>
                      <p
                        className={`truncate text-xs ${
                          feedTheme === "dark"
                            ? "text-[#AAAAAA]"
                            : "text-[#606060]"
                        }`}
                      >
                        {card.meta}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
