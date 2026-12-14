"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eye, EyeOff, RotateCcw, Upload } from "lucide-react";
import { useAutoScrollToResult } from "@/hooks/useAutoScrollToResult";

type Platform = "youtube" | "instagram" | "tiktok";
type FitMode = "cover" | "contain";

interface DangerZone {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  severity: "high" | "medium";
}

interface PlatformTemplate {
  id: Platform;
  name: string;
  topLabel: string;
  handleText: string;
  captionText: string;
  zones: DangerZone[];
  safeBox: { x: number; y: number; w: number; h: number };
}

const CANVAS_W = 1080;
const CANVAS_H = 1920;

const PLATFORM_TEMPLATES: Record<Platform, PlatformTemplate> = {
  youtube: {
    id: "youtube",
    name: "YouTube Shorts",
    topLabel: "Status Bar & Shorts Header",
    handleText: "@CreatorChannel • Subscribe",
    captionText: "Your Shorts video title & #hashtags go here...",
    zones: [
      {
        label: "Top Bar / Search / Camera",
        x: 0,
        y: 0,
        w: 1080,
        h: 220,
        severity: "high",
      },
      {
        label: "Right Actions (Like, Comment, Share, Remix)",
        x: 870,
        y: 790,
        w: 210,
        h: 980,
        severity: "high",
      },
      {
        label: "Channel Handle, Title & Subscribe",
        x: 0,
        y: 1460,
        w: 870,
        h: 360,
        severity: "high",
      },
      {
        label: "Bottom Scrubber & Audio",
        x: 0,
        y: 1820,
        w: 1080,
        h: 100,
        severity: "high",
      },
      {
        label: "Left Margin Padding",
        x: 0,
        y: 220,
        w: 56,
        h: 1240,
        severity: "medium",
      },
    ],
    safeBox: { x: 56, y: 220, w: 814, h: 1240 },
  },
  instagram: {
    id: "instagram",
    name: "Instagram Reels",
    topLabel: "Reels Header & Camera",
    handleText: "creatorhandle • Follow",
    captionText: "Reel caption preview... more • Original Audio",
    zones: [
      {
        label: "Top Status & Reels Header",
        x: 0,
        y: 0,
        w: 1080,
        h: 210,
        severity: "high",
      },
      {
        label: "Right Actions (Like, Comment, Share, Menu)",
        x: 880,
        y: 960,
        w: 200,
        h: 820,
        severity: "high",
      },
      {
        label: "Username, Caption & Audio",
        x: 0,
        y: 1450,
        w: 880,
        h: 370,
        severity: "high",
      },
      {
        label: "Bottom App Navigation",
        x: 0,
        y: 1820,
        w: 1080,
        h: 100,
        severity: "high",
      },
      {
        label: "Left Margin Padding",
        x: 0,
        y: 210,
        w: 54,
        h: 1240,
        severity: "medium",
      },
    ],
    safeBox: { x: 54, y: 210, w: 826, h: 1240 },
  },
  tiktok: {
    id: "tiktok",
    name: "TikTok",
    topLabel: "Following | For You • Search",
    handleText: "@creatorhandle",
    captionText: "TikTok caption text and hashtags... ♫ Original Sound",
    zones: [
      {
        label: "Top Tabs (Following / For You / Search)",
        x: 0,
        y: 0,
        w: 1080,
        h: 230,
        severity: "high",
      },
      {
        label: "Right Rail (Profile, Like, Comment, Save, Share)",
        x: 875,
        y: 830,
        w: 205,
        h: 940,
        severity: "high",
      },
      {
        label: "Handle, Description & Sound Ticker",
        x: 0,
        y: 1440,
        w: 875,
        h: 360,
        severity: "high",
      },
      {
        label: "Bottom Navigation Bar",
        x: 0,
        y: 1800,
        w: 1080,
        h: 120,
        severity: "high",
      },
      {
        label: "Left Margin Padding",
        x: 0,
        y: 230,
        w: 52,
        h: 1210,
        severity: "medium",
      },
    ],
    safeBox: { x: 52, y: 230, w: 823, h: 1210 },
  },
};

function drawSampleGrid(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#141414";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle 60px grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= CANVAS_W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_H);
    ctx.stroke();
  }
  for (let y = 0; y <= CANVAS_H; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  // Center crosshairs
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(CANVAS_W / 2, 0);
  ctx.lineTo(CANVAS_W / 2, CANVAS_H);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, CANVAS_H / 2);
  ctx.lineTo(CANVAS_W, CANVAS_H / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Sample subject & text framing placeholder
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(140, 480, 680, 740, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = "600 44px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("9:16 Sample Preview", 480, 810);

  ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
  ctx.font = "400 30px system-ui, -apple-system, sans-serif";
  ctx.fillText("1080 × 1920 px", 480, 868);
  ctx.fillText("Drop your frame to check safe areas", 480, 922);
  ctx.textAlign = "left";
}

function drawMockPlatformUi(
  ctx: CanvasRenderingContext2D,
  template: PlatformTemplate
) {
  ctx.save();

  // Top mock bar
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = "600 30px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(template.topLabel, CANVAS_W / 2, 128);
  ctx.textAlign = "left";

  // Right-side mock action circles
  const iconX = 975;
  const startY = template.id === "instagram" ? 1050 : 920;
  const labels =
    template.id === "tiktok"
      ? ["+", "Like", "412", "Save", "Share", "Audio"]
      : template.id === "instagram"
        ? ["Like", "324", "Share", "More", "Audio"]
        : ["Like", "Dislike", "218", "Share", "Remix", "Audio"];

  labels.forEach((label, idx) => {
    const cy = startY + idx * 138;
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(iconX, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, iconX, cy + 62);
  });

  // Bottom handle & caption mock
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.font = "700 34px system-ui, -apple-system, sans-serif";
  ctx.fillText(template.handleText, 64, 1555);

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.font = "400 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(template.captionText, 64, 1615);

  // Scrubber / bottom nav bar
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.fillRect(0, 1815, CANVAS_W, 4);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fillRect(0, 1815, 380, 4);

  ctx.restore();
}

export function SafeZoneCheckerTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { resultRef, isHighlighted, triggerScrollToResult } =
    useAutoScrollToResult<HTMLDivElement>();

  const [platform, setPlatform] = useState<Platform>("youtube");
  const [fitMode, setFitMode] = useState<FitMode>("cover");
  const [showMockUi, setShowMockUi] = useState(true);
  const [showZoneLabels, setShowZoneLabels] = useState(true);
  const [overlayOpacity, setOverlayOpacity] = useState(34);
  const [isDragging, setIsDragging] = useState(false);

  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(
    null
  );
  const [fileName, setFileName] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{
    w: number;
    h: number;
  } | null>(null);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    if (uploadedImage) {
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const imgRatio = uploadedImage.width / uploadedImage.height;
      const canvasRatio = CANVAS_W / CANVAS_H;

      let drawW = CANVAS_W;
      let drawH = CANVAS_H;
      let offsetX = 0;
      let offsetY = 0;

      if (fitMode === "cover") {
        if (imgRatio > canvasRatio) {
          drawH = CANVAS_H;
          drawW = CANVAS_H * imgRatio;
          offsetX = (CANVAS_W - drawW) / 2;
        } else {
          drawW = CANVAS_W;
          drawH = CANVAS_W / imgRatio;
          offsetY = (CANVAS_H - drawH) / 2;
        }
      } else {
        if (imgRatio > canvasRatio) {
          drawW = CANVAS_W;
          drawH = CANVAS_W / imgRatio;
          offsetY = (CANVAS_H - drawH) / 2;
        } else {
          drawH = CANVAS_H;
          drawW = CANVAS_H * imgRatio;
          offsetX = (CANVAS_W - drawW) / 2;
        }
      }

      ctx.drawImage(uploadedImage, offsetX, offsetY, drawW, drawH);
    } else {
      drawSampleGrid(ctx);
    }

    const template = PLATFORM_TEMPLATES[platform];
    const highAlpha = overlayOpacity / 100;
    const mediumAlpha = Math.max(0.12, (overlayOpacity * 0.65) / 100);

    // Draw danger-zone overlays
    for (const zone of template.zones) {
      ctx.fillStyle =
        zone.severity === "high"
          ? `rgba(220, 38, 38, ${highAlpha})`
          : `rgba(217, 119, 6, ${mediumAlpha})`;
      ctx.fillRect(zone.x, zone.y, zone.w, zone.h);

      ctx.strokeStyle =
        zone.severity === "high"
          ? "rgba(248, 113, 113, 0.7)"
          : "rgba(251, 191, 36, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(zone.x + 1, zone.y + 1, zone.w - 2, zone.h - 2);
    }

    // Safe area outline
    const { safeBox } = template;
    ctx.save();
    ctx.strokeStyle = "rgba(34, 197, 94, 0.9)";
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 10]);
    ctx.strokeRect(safeBox.x, safeBox.y, safeBox.w, safeBox.h);
    ctx.restore();

    if (showZoneLabels) {
      ctx.fillStyle = "rgba(22, 163, 74, 0.92)";
      ctx.fillRect(safeBox.x + 16, safeBox.y + 16, 220, 44);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 24px system-ui, -apple-system, sans-serif";
      ctx.fillText("SAFE AREA", safeBox.x + 34, safeBox.y + 46);
    }

    if (showMockUi) {
      drawMockPlatformUi(ctx, template);
    }
  }, [
    fitMode,
    overlayOpacity,
    platform,
    showMockUi,
    showZoneLabels,
    uploadedImage,
  ]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        setFileName(file.name);
        setImageDimensions({ w: img.width, h: img.height });
        triggerScrollToResult();
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `toolbox-${platform}-safe-zone.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleReset = () => {
    setUploadedImage(null);
    setFileName(null);
    setImageDimensions(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Left Controls */}
      <div className="min-w-0 space-y-6 lg:col-span-5">
        {/* Platform Switcher */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-500">
            1. Platform Overlay Template
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(PLATFORM_TEMPLATES) as Platform[]).map((key) => {
              const item = PLATFORM_TEMPLATES[key];
              const active = platform === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPlatform(key)}
                  className={`min-h-[44px] rounded-lg border px-2 py-2 text-center text-xs font-semibold leading-tight transition-colors sm:px-3 sm:text-sm ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[#E5E7EB] bg-[#F9FAFB] text-[#111111] hover:border-[#111111]/40"
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload Dropzone */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-500">
            2. Upload 9:16 Frame or Screenshot
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-colors ${
              isDragging
                ? "border-[#111111] bg-[#F9FAFB]"
                : "border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#111111]/60"
            }`}
          >
            <Upload className="mb-2 h-6 w-6 text-[#111111]" />
            <p className="max-w-full break-words text-sm font-medium text-[#111111]">
              {fileName ? fileName : "Click or drag & drop a 9:16 image"}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {imageDimensions
                ? `Loaded: ${imageDimensions.w} × ${imageDimensions.h} px`
                : "PNG, JPG, or WebP • Processed locally on canvas"}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
          </div>

          {uploadedImage && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setFitMode("cover")}
                  className={`min-h-[40px] rounded-md px-3 py-1.5 font-medium ${
                    fitMode === "cover"
                      ? "bg-[#111111] text-white"
                      : "text-neutral-600"
                  }`}
                >
                  Cover
                </button>
                <button
                  type="button"
                  onClick={() => setFitMode("contain")}
                  className={`min-h-[40px] rounded-md px-3 py-1.5 font-medium ${
                    fitMode === "contain"
                      ? "bg-[#111111] text-white"
                      : "text-neutral-600"
                  }`}
                >
                  Contain
                </button>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-neutral-700 hover:border-[#111111] hover:text-[#111111]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to Sample</span>
              </button>
            </div>
          )}
        </div>

        {/* Display Options */}
        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Overlay Controls
            </span>
            <span className="font-mono text-xs text-neutral-600">
              {overlayOpacity}% opacity
            </span>
          </div>

          <input
            type="range"
            min={15}
            max={65}
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(Number(e.target.value))}
            aria-label="Danger zone opacity"
            className="w-full accent-[#111111]"
          />

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowMockUi((prev) => !prev)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#111111] sm:flex-none"
            >
              {showMockUi ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              <span>{showMockUi ? "Mock UI: On" : "Mock UI: Off"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowZoneLabels((prev) => !prev)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#111111] sm:flex-none"
            >
              <span>
                {showZoneLabels ? "Safe Badge: On" : "Safe Badge: Off"}
              </span>
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2 rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs text-neutral-600">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-xs bg-red-600/70" />
            <span>
              <strong className="text-[#111111]">Red Danger Zone:</strong>{" "}
              Action buttons, caption, handle, and top navigation.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-xs bg-amber-500/60" />
            <span>
              <strong className="text-[#111111]">Amber Caution:</strong> Edge
              gutter padding across smaller phone viewports.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-xs border border-dashed border-green-600" />
            <span>
              <strong className="text-[#111111]">Green Safe Zone:</strong>{" "}
              Unobstructed area for hooks, captions, and faces.
            </span>
          </div>
        </div>

        {/* Download CTA */}
        <button
          type="button"
          onClick={handleDownload}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Download className="h-4 w-4" />
          <span>Download Preview with Overlay</span>
        </button>
      </div>

      {/* Right Live 9:16 Canvas */}
      <div
        ref={resultRef}
        className={`flex min-w-0 scroll-mt-24 flex-col items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 transition-all sm:p-6 lg:col-span-7 ${
          isHighlighted ? "ring-2 ring-black/20" : ""
        }`}
      >
        <div className="mx-auto mb-3 flex w-full max-w-[320px] items-center justify-between gap-2 text-xs text-neutral-500">
          <span className="font-medium text-[#111111]">
            {PLATFORM_TEMPLATES[platform].name}
          </span>
          <span className="font-mono">1080 × 1920 (9:16)</span>
        </div>

        <div className="mx-auto aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#111111] shadow-sm">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            role="img"
            aria-label={`${PLATFORM_TEMPLATES[platform].name} 9:16 safe-zone overlay preview`}
            className="block h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}
