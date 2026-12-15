import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { ChapterFormatterTool } from "@/components/tools/ChapterFormatterTool";
import { getToolBySlug } from "@/data/tools";
import { SITE_DOMAIN, SITE_NAME } from "@/config/site";

const tool = getToolBySlug("youtube-chapter-formatter");

export const metadata: Metadata = tool
  ? {
      title: {
        absolute: tool.seoTitle,
      },
      description: tool.seoDescription,
      keywords: tool.keywords,
      alternates: {
        canonical: `${SITE_DOMAIN}/tools/${tool.slug}`,
      },
      openGraph: {
        siteName: SITE_NAME,
        title: tool.seoTitle,
        description: tool.seoDescription,
        url: `${SITE_DOMAIN}/tools/${tool.slug}`,
        type: "website",
      },
    }
  : {};

export default function YouTubeChapterFormatterPage() {
  if (!tool) notFound();

  return (
    <ToolPageLayout tool={tool}>
      <ChapterFormatterTool />
    </ToolPageLayout>
  );
}
