import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Zap, Layers } from "lucide-react";
import { SITE_DOMAIN, SITE_NAME } from "@/config/site";
import { getLiveTools } from "@/data/tools";

const pageTitle = "About — Free Client-Side Creator Tools";
const pageDescription = `Learn how ${SITE_NAME} delivers fast, privacy-first, 100% browser-based tools for video creators, editors, and publishers with zero server file uploads.`;

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: `${SITE_DOMAIN}/about`,
  },
  openGraph: {
    siteName: SITE_NAME,
    title: `${pageTitle} | ${SITE_NAME}`,
    description: pageDescription,
    url: `${SITE_DOMAIN}/about`,
    type: "website",
  },
};

export default function AboutPage() {
  const liveTools = getLiveTools();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 space-y-3 border-b border-[#E5E7EB] pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          About {SITE_NAME}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl md:text-4xl">
          Built for creators who value speed and privacy.
        </h1>
        <p className="text-base leading-relaxed text-neutral-600">
          {SITE_NAME} is a collection of lightweight, browser-based utilities
          designed to solve everyday publishing headaches—without accounts,
          paywalls, or server uploads.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-5">
          <ShieldCheck className="mb-3 h-5 w-5 text-[#111111]" />
          <h2 className="text-sm font-semibold text-[#111111]">
            100% Client-Side
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
            Images, titles, and chapter outlines stay strictly inside your
            browser memory. Nothing is uploaded to our servers.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-5">
          <Zap className="mb-3 h-5 w-5 text-[#111111]" />
          <h2 className="text-sm font-semibold text-[#111111]">
            Instant Execution
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
            Powered by native Web APIs like HTML5 Canvas and instant text
            parsing so every tool responds as you type or drop files.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-5">
          <Layers className="mb-3 h-5 w-5 text-[#111111]" />
          <h2 className="text-sm font-semibold text-[#111111]">
            Expanding Toolbox
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
            Starting with Creator &amp; Social Media utilities, with dedicated
            Image, Text, and Developer toolkits on the roadmap.
          </p>
        </div>
      </div>

      <div className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-[#111111]">
          Available Tools
        </h2>
        <ul className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {liveTools.map((tool) => (
            <li key={tool.id} className="p-4">
              <Link
                href={`/tools/${tool.slug}`}
                className="inline-flex min-h-[44px] items-center font-medium text-[#111111] hover:underline"
              >
                {tool.title}
              </Link>
              <p className="mt-1 text-sm text-neutral-600">{tool.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
