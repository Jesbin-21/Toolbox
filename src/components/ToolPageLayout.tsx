import type { ReactNode } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronRight, ShieldCheck } from "lucide-react";
import {
  getCategoryById,
  SITE_CONFIG,
  TOOLS,
  type ToolMetadata,
} from "@/data/tools";
import { ToolIcon } from "@/components/ToolIcon";

interface ToolPageLayoutProps {
  tool: ToolMetadata;
  children: ReactNode;
}

export function ToolPageLayout({ tool, children }: ToolPageLayoutProps) {
  const category = getCategoryById(tool.category);
  const categoryName = category?.name ?? "Creator Tools";

  const relatedTools = TOOLS.filter(
    (item) => item.status === "live" && item.slug !== tool.slug
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.title,
        url: `${SITE_CONFIG.url}/tools/${tool.slug}`,
        description: tool.seoDescription,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_CONFIG.url}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryName,
            item: `${SITE_CONFIG.url}/?category=${tool.category}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.title,
            item: `${SITE_CONFIG.url}/tools/${tool.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500"
      >
        <Link
          href="/"
          className="inline-flex min-h-[36px] items-center transition-colors hover:text-[#111111]"
        >
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
        <Link
          href={`/?category=${tool.category}`}
          className="inline-flex min-h-[36px] items-center transition-colors hover:text-[#111111]"
        >
          {categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
        <span className="min-w-0 break-words text-[#111111]">{tool.title}</span>
      </nav>

      {/* 2. Tool Header */}
      <header className="mb-6 space-y-3">
        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-medium text-[#111111]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
          <span className="truncate">{SITE_CONFIG.privacyBadge}</span>
        </div>

        <h1 className="break-words text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl md:text-4xl">
          {tool.title}
        </h1>

        <p className="max-w-3xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          {tool.description}
        </p>
      </header>

      {/* AdSense Horizontal Slot */}
      {/*
        <div className="my-6 flex min-h-[90px] w-full max-w-full items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
          <ins className="adsbygoogle" style={{ display: "block" }} data-ad-slot="TOP_HORIZONTAL_SLOT" />
        </div>
      */}

      {/* 3. Interactive Tool Workspace */}
      <section
        aria-label={`${tool.title} workspace`}
        className="w-full min-w-0 rounded-xl border border-[#E5E7EB] bg-white p-3.5 sm:p-6"
      >
        {children}
      </section>

      {/* 4. Server-Rendered SEO Content Block */}
      <section
        aria-label="Tool documentation and FAQ"
        className="mt-12 space-y-10 border-t border-[#E5E7EB] pt-10"
      >
        {/* How to Use (3 Steps) */}
        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-[#111111]">
            How to Use {tool.shortTitle}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {tool.howToUse.map((step, index) => (
              <div
                key={step.title}
                className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-5"
              >
                <div className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#111111] text-xs font-semibold text-white">
                  {index + 1}
                </div>
                <h3 className="mb-1.5 text-sm font-semibold text-[#111111]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-neutral-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Key Features */}
        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-[#111111]">
            Key Features
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {tool.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-white p-3.5 text-sm text-neutral-700"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3-Question FAQ */}
        <div>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-[#111111]">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
            {tool.faq.map((item) => (
              <details key={item.question} className="group px-4 py-2 sm:px-5 sm:py-3">
                <summary className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4 py-2 text-sm font-semibold text-[#111111] sm:text-base">
                  <span>{item.question}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-neutral-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-3 pt-1 text-sm leading-relaxed text-neutral-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* Related Creator Tools */}
        {relatedTools.length > 0 && (
          <div>
            <h2 className="mb-4 text-lg font-semibold tracking-tight text-[#111111]">
              Related Creator Tools
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {relatedTools.map((related) => (
                <Link
                  key={related.id}
                  href={`/tools/${related.slug}`}
                  className="group rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 transition-colors hover:border-[#111111]"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111111]">
                      <ToolIcon name={related.icon} className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-semibold text-[#111111]">
                      {related.shortTitle}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-neutral-600">
                    {related.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* AdSense Horizontal Slot */}
      {/*
        <div className="mt-10 flex min-h-[90px] w-full max-w-full items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
          <ins className="adsbygoogle" style={{ display: "block" }} data-ad-slot="BOTTOM_HORIZONTAL_SLOT" />
        </div>
      */}
    </div>
  );
}
