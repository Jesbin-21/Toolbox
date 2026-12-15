import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { TagHashtagExtractorTool } from "@/components/tools/TagHashtagExtractorTool";
import { getToolBySlug } from "@/data/tools";
import { SITE_DOMAIN, SITE_NAME } from "@/config/site";

const tool = getToolBySlug("youtube-tag-hashtag-extractor");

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

export default function YouTubeTagHashtagExtractorPage() {
  if (!tool) notFound();

  return (
    <ToolPageLayout tool={tool}>
      <TagHashtagExtractorTool />
    </ToolPageLayout>
  );
}
