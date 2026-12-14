import { SITE_CONFIG, SITE_NAME } from "@/config/site";

export { SITE_CONFIG };

export type CategoryId =
  | "creator-tools"
  | "image-tools"
  | "text-tools"
  | "dev-tools";

export type CategoryStatus = "active" | "coming-soon";
export type ToolStatus = "live" | "coming-soon";

export type ToolIconName =
  | "smartphone"
  | "image"
  | "list-ordered"
  | "type"
  | "hash";

export interface ToolStep {
  title: string;
  description: string;
}

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolMetadata {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  category: CategoryId;
  status: ToolStatus;
  icon: ToolIconName;
  badge: string;
  howToUse: ToolStep[];
  features: string[];
  faq: ToolFaq[];
}

export interface CategoryConfig {
  id: CategoryId;
  name: string;
  fullName: string;
  description: string;
  status: CategoryStatus;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "creator-tools",
    name: "Creator Tools",
    fullName: "Creator & Social Media Tools",
    description:
      "Safe-zone checkers, YouTube thumbnail utilities, chapter formatters, and platform character counters.",
    status: "active",
  },
  {
    id: "image-tools",
    name: "Image Tools",
    fullName: "Image & Media Tools",
    description:
      "Client-side image compression, aspect-ratio cropping, EXIF metadata removal, and format converters.",
    status: "coming-soon",
  },
  {
    id: "text-tools",
    name: "Text Tools",
    fullName: "Text & Writing Tools",
    description:
      "Case converters, diff checkers, markdown previewers, and clean text sanitizers.",
    status: "coming-soon",
  },
  {
    id: "dev-tools",
    name: "Dev Tools",
    fullName: "Developer Utilities",
    description:
      "JSON formatters, regex testers, JWT decoders, and Base64/URL encoders.",
    status: "coming-soon",
  },
];

export const TOOLS: ToolMetadata[] = [
  {
    id: "shorts-safe-zone-checker",
    slug: "shorts-safe-zone-checker",
    title: "Shorts & Reels Safe-Zone Checker",
    shortTitle: "Safe-Zone Checker",
    description:
      "Preview your 9:16 vertical video frames against YouTube Shorts, Instagram Reels, and TikTok UI overlays before publishing.",
    seoTitle: `Shorts & Reels Safe-Zone Checker | ${SITE_NAME}`,
    seoDescription:
      "Upload any 9:16 frame and preview YouTube Shorts, Instagram Reels, and TikTok UI danger zones in your browser. Zero uploads and instant PNG export.",
    keywords: [
      "shorts safe zone checker",
      "instagram reels safe zone template",
      "tiktok safe zone overlay",
      "9:16 safe area checker",
      "youtube shorts ui overlay",
    ],
    category: "creator-tools",
    status: "live",
    icon: "smartphone",
    badge: "9:16 Canvas",
    howToUse: [
      {
        title: "Upload or drop your 9:16 frame",
        description:
          "Drag and drop a screenshot or cover frame from your vertical video onto the canvas, or test with the built-in dark grid.",
      },
      {
        title: "Switch platform UI overlays",
        description:
          "Toggle between YouTube Shorts, Instagram Reels, and TikTok to inspect right-side action buttons, top navigation, and bottom caption zones.",
      },
      {
        title: "Export your safe-zone proof",
        description:
          "Confirm your headlines and subject sit inside the clear area, then click Download Preview with Overlay to save a reference PNG.",
      },
    ],
    features: [
      "Accurate platform danger zones for YouTube Shorts, Instagram Reels, and TikTok",
      "HTML5 Canvas rendering at full 1080 × 1920 vertical resolution",
      "Built-in dark safe-zone reference grid when no image is loaded",
      "Cover and Contain image fit modes for any aspect ratio",
      "One-click PNG download with overlays baked in for client or editor review",
      "100% client-side execution — your unreleased frames never leave your device",
    ],
    faq: [
      {
        question: "Why do I need a safe-zone checker for Shorts, Reels, and TikTok?",
        answer:
          "Each vertical video app places interactive buttons, channel handles, captions, and top search icons over the edges of your 9:16 video. Checking safe zones prevents your subtitles, hooks, and CTAs from being covered by platform UI.",
      },
      {
        question: "Are my uploaded images sent to a server?",
        answer:
          "No. Your image is read directly into browser memory via the FileReader API and drawn onto an HTML5 Canvas locally. Nothing is ever uploaded or stored remotely.",
      },
      {
        question: "What dimensions should my vertical frame be?",
        answer:
          "Standard vertical video uses a 9:16 aspect ratio such as 1080 × 1920 pixels or 2160 × 3840 pixels. If you upload another size, you can switch between Cover and Contain modes to inspect framing.",
      },
    ],
  },
  {
    id: "youtube-thumbnail-grabber",
    slug: "youtube-thumbnail-grabber",
    title: "YouTube Thumbnail Grabber & Feed Previewer",
    shortTitle: "Thumbnail Grabber",
    description:
      "Extract HD, SD, and HQ thumbnails from any YouTube URL and test your own custom thumbnails in a realistic Light/Dark Home Feed.",
    seoTitle: `YouTube Thumbnail Grabber & Previewer | ${SITE_NAME}`,
    seoDescription:
      "Download HD, SD, and HQ YouTube thumbnails from watch, Shorts, or youtu.be links, and preview custom designs in a Light or Dark YouTube Home Feed.",
    keywords: [
      "youtube thumbnail grabber",
      "download youtube thumbnail hd",
      "youtube thumbnail previewer",
      "youtube home feed simulator",
      "youtube shorts thumbnail downloader",
    ],
    category: "creator-tools",
    status: "live",
    icon: "image",
    badge: "HD + Feed Sim",
    howToUse: [
      {
        title: "Paste any YouTube video or Shorts URL",
        description:
          "Enter a standard watch link, shortened youtu.be URL, Shorts URL, or 11-character video ID to extract thumbnails immediately.",
      },
      {
        title: "Download HD, SD, or HQ resolutions",
        description:
          "Inspect the 1280×720, 640×480, and 480×360 cards and click Download Image to save the JPEG file directly to your device.",
      },
      {
        title: "Test designs in the Feed Previewer tab",
        description:
          "Switch to Feed Previewer, upload your draft thumbnail, enter a test title and channel name, and compare Light vs Dark Mode visibility.",
      },
    ],
    features: [
      "Supports youtube.com/watch, youtu.be, youtube.com/shorts, embed, and live URLs",
      "Displays HD (maxresdefault), SD (sddefault), and HQ (hqdefault) thumbnails with live detected dimensions",
      "One-click browser blob download without third-party redirects",
      "Realistic YouTube Home Feed simulator with two comparison cards",
      "Instant Light Mode and Dark Mode toggle plus slot position switcher",
    ],
    faq: [
      {
        question: "Why is HD (1280×720) sometimes unavailable for older videos?",
        answer:
          "YouTube only generates maxresdefault.jpg when the original upload is 720p or higher with a custom or high-res thumbnail. When unavailable, YouTube serves a tiny placeholder and SD or HQ provides the sharpest real image.",
      },
      {
        question: "Can I preview a YouTube thumbnail before uploading my video?",
        answer:
          "Yes. Open the Feed Previewer tab inside this tool to upload your draft image, type your working title and channel name, and inspect how it stands out in both Light and Dark YouTube themes.",
      },
      {
        question: "Does the Thumbnail Grabber work for YouTube Shorts links?",
        answer:
          "Yes. Paste any youtube.com/shorts/VIDEO_ID link and the tool automatically extracts the 11-character video ID and loads its available thumbnail resolutions.",
      },
    ],
  },
  {
    id: "youtube-chapter-formatter",
    slug: "youtube-chapter-formatter",
    title: "YouTube Timestamp & Chapter Formatter",
    shortTitle: "Chapter Formatter",
    description:
      "Clean, pad, sort, and validate YouTube video chapters against official rules (00:00 start, 3+ chapters, and 10s minimum spacing).",
    seoTitle: `YouTube Timestamp & Chapter Formatter | ${SITE_NAME}`,
    seoDescription:
      "Normalize messy timestamps, sort video chapters chronologically, and validate YouTube 00:00 start, 3-chapter minimum, and 10-second spacing rules.",
    keywords: [
      "youtube chapter formatter",
      "youtube timestamp validator",
      "fix youtube chapters not working",
      "youtube timestamp normalizer",
      "youtube chapter generator",
    ],
    category: "creator-tools",
    status: "live",
    icon: "list-ordered",
    badge: "Rule Validator",
    howToUse: [
      {
        title: "Paste rough timestamps and notes",
        description:
          "Drop your unformatted outline, editing notes, or mixed timestamps like 0:0 Intro or 1:5 - Setup into the left editor.",
      },
      {
        title: "Review automatic normalization and rules",
        description:
          "Timestamps are padded (e.g., 1:5 → 01:05), sorted chronologically, and checked for 00:00 start, 3+ chapters, and 10-second gaps.",
      },
      {
        title: "Auto-fix and copy into your description",
        description:
          "Click Auto-fix 00:00 if needed, resolve any highlighted <10s conflicts, and copy the clean chapter list in one click.",
      },
    ],
    features: [
      "Normalizes single-digit minutes/seconds and optional hours (0:0 → 00:00, 1:5 → 01:05)",
      "Chronological sorting even when pasted notes are out of order",
      "Validates all three official YouTube chapter eligibility rules in real time",
      "One-click Auto-fix 00:00 button when the starting timestamp is missing",
      "Highlights exact chapter pairs that violate the 10-second minimum gap rule",
    ],
    faq: [
      {
        question: "Why are my YouTube chapters not showing up on my video?",
        answer:
          "YouTube requires three conditions for chapters to activate: the first timestamp must be 00:00, there must be at least 3 timestamps listed in ascending order, and every chapter must be at least 10 seconds long.",
      },
      {
        question: "What timestamp formats can I paste into the formatter?",
        answer:
          "You can paste MM:SS, M:S, H:MM:SS, bracketed timestamps like [1:05], or lines with dashes and colons such as 2:4 - Overview. The parser cleans punctuation automatically.",
      },
      {
        question: "What does the Auto-fix 00:00 button do?",
        answer:
          "If your list starts after 00:00 (for example at 00:12), clicking Auto-fix 00:00 inserts a 00:00 Intro chapter at the top of your list so YouTube recognizes the chapter sequence.",
      },
    ],
  },
  {
    id: "social-character-counter",
    slug: "social-character-counter",
    title: "Social Media Character & Title Truncation Counter",
    shortTitle: "Character Counter",
    description:
      "Check real-time character limits and exact mobile truncation cutoffs for YouTube titles, descriptions, Instagram captions, and X posts.",
    seoTitle: `Social Media Character & Cutoff Counter | ${SITE_NAME}`,
    seoDescription:
      "Check YouTube title 60-char mobile truncation, description 150-char fold, Instagram 125-char caption cutoff, hashtag limits, and X 280-char counts.",
    keywords: [
      "youtube title length checker",
      "youtube title truncation preview",
      "instagram caption character counter",
      "social media character limit tool",
      "twitter x character counter",
    ],
    category: "creator-tools",
    status: "live",
    icon: "type",
    badge: "Live Cutoffs",
    howToUse: [
      {
        title: "Type or paste your title, caption, or post",
        description:
          "Enter your draft copy in the main editor to evaluate character counts across every major platform simultaneously.",
      },
      {
        title: "Check fold cutoffs and mobile truncation",
        description:
          "Watch the 60-character YouTube mobile title marker, 150-character YouTube description fold, 125-character Instagram fold, and 280-character X limit.",
      },
      {
        title: "Clean spacing and copy your final draft",
        description:
          "Use Remove Extra Line Breaks to tidy pasted copy, verify Instagram hashtags stay at 30 or below, and click Copy Text.",
      },
    ],
    features: [
      "YouTube Title meter with 60-character mobile truncation marker and 100-character hard limit",
      "YouTube Description 150-character 'Show more' fold preview out of 5,000 characters",
      "Instagram Caption 125-character cutoff preview out of 2,200 characters plus live hashtag warning (>30)",
      "X / Twitter 280-character progress bar and remaining-character readout",
      "One-click Copy Text, Clear, and Remove Extra Line Breaks utilities",
    ],
    faq: [
      {
        question: "Why does the YouTube Title bar show a marker at 60 characters?",
        answer:
          "Although YouTube allows up to 100 characters in a title, mobile search results and home feeds typically truncate titles around 55–65 characters. Placing your hook within the first 60 characters avoids mid-word cutoffs.",
      },
      {
        question: "How many hashtags are allowed in an Instagram caption?",
        answer:
          "Instagram allows up to 30 hashtags per caption. The live hashtag counter tracks every #tag in your text and flags a warning if you exceed 30.",
      },
      {
        question: "What does Remove Extra Line Breaks do?",
        answer:
          "It trims trailing spaces on each line and collapses three or more consecutive blank lines into clean paragraph breaks so your social posts paste neatly.",
      },
    ],
  },
  {
    id: "youtube-tag-hashtag-extractor",
    slug: "youtube-tag-hashtag-extractor",
    title: "YouTube Video Tag & Hashtag Extractor + 500-Character Counter",
    shortTitle: "Tag & Hashtag Optimizer",
    description:
      "Clean duplicate YouTube tags, optimize against the strict 500-character studio limit, generate top-3 description hashtags, and extract hidden tags from any video source.",
    seoTitle: `YouTube Tag Extractor & 500-Char Tool | ${SITE_NAME}`,
    seoDescription:
      "Clean duplicate YouTube tags within the 500-character limit, generate top-3 title hashtags, and extract hidden video tags locally without any API.",
    keywords: [
      "youtube tag extractor",
      "youtube 500 character tag limit",
      "youtube hashtag generator",
      "extract youtube video tags without api",
      "youtube meta keywords extractor",
    ],
    category: "creator-tools",
    status: "live",
    icon: "hash",
    badge: "500-Char Limit",
    howToUse: [
      {
        title: "Paste keywords, titles, or raw tag lists",
        description:
          "Drop your rough comma-separated keywords, brainstormed phrases, or video title into Tab 1 to strip duplicates, trim spacing, and generate clean #hashtags.",
      },
      {
        title: "Trim tags within the 500-character limit",
        description:
          "Watch the live 500-character progress bar—any tags that push your list over 500 characters turn red so you can remove them in a single click.",
      },
      {
        title: "Extract tags from any YouTube video source",
        description:
          "Switch to Tab 2, paste any YouTube URL to get the Video ID and view-source link, then paste the HTML source or meta keywords snippet to extract every tag as clickable pills.",
      },
    ],
    features: [
      "Automatic duplicate removal, whitespace trimming, and comma-separated tag formatting",
      "Live 500-character YouTube Studio meter with per-tag overflow highlighting and one-click removal",
      "Clean #hashtag generator stripping spaces and special characters with Copy Top 3 Hashtags",
      "Zero-API YouTube Video Tag Extractor supporting watch, youtu.be, and Shorts URLs",
      "Parses both <meta name=\"keywords\"> HTML tags and ytInitialPlayerResponse JSON keyword arrays",
      "One-click Send to 500-Char Optimizer workflow between tabs",
    ],
    faq: [
      {
        question: "How does YouTube's 500-character tag limit work?",
        answer:
          "YouTube Studio allows a combined maximum of 500 characters across all video tags in the Tags field, including the commas separating them. If you paste over 500 characters, YouTube refuses to save changes—so keeping your formatted tag list at or under 500 characters ensures every keyword saves cleanly.",
      },
      {
        question: "Why does the tool highlight and copy the top 3 hashtags?",
        answer:
          "When you add hashtags in your YouTube video description, YouTube automatically displays the first three valid hashtags as clickable blue links directly above your video title (unless your video specifies a location). Putting your three highest-signal #hashtags first maximizes visibility.",
      },
      {
        question: "How can I extract another video's tags without a YouTube API?",
        answer:
          "YouTube embeds each video's hidden tags inside the page HTML inside <meta name=\"keywords\" content=\"...\"> and the player keywords JSON. Tab 2 gives you a direct view-source: link for any Video ID and parses the pasted HTML or meta snippet locally in your browser.",
      },
    ],
  },
];

export function getCategoryById(id: CategoryId): CategoryConfig | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

export function getToolBySlug(slug: string): ToolMetadata | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getLiveTools(): ToolMetadata[] {
  return TOOLS.filter((tool) => tool.status === "live");
}

export function getToolsByCategory(categoryId: CategoryId): ToolMetadata[] {
  return TOOLS.filter((tool) => tool.category === categoryId);
}
