import Link from "next/link";
import { CATEGORIES, TOOLS } from "@/data/tools";
import {
  SITE_NAME,
  SITE_PRIVACY_BADGE,
  SITE_TAGLINE,
} from "@/config/site";

async function getCurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const liveTools = TOOLS.filter((t) => t.status === "live");
  const currentYear = await getCurrentYear();

  return (
    <footer className="mt-auto border-t border-[#E5E7EB] bg-[#F9FAFB]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 sm:gap-8">
          {/* Brand */}
          <div className="col-span-2 space-y-3 sm:col-span-1">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-[#111111]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#111111] text-xs font-bold text-white">
                TB
              </span>
              <span className="text-base font-semibold tracking-tight">
                {SITE_NAME}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-neutral-600">
              {SITE_TAGLINE}
            </p>
            <p className="inline-block max-w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-600">
              {SITE_PRIVACY_BADGE}
            </p>
          </div>

          {/* Creator Tools */}
          <div className="min-w-0">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Creator Tools
            </h2>
            <ul className="space-y-0.5 text-sm">
              {liveTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="inline-flex min-h-[44px] w-full items-center py-1 text-neutral-600 transition-colors hover:text-[#111111]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories Roadmap */}
          <div className="min-w-0">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Categories
            </h2>
            <ul className="space-y-0.5 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/?category=${category.id}`}
                    className="inline-flex min-h-[44px] w-full items-center gap-2 py-1 text-neutral-600 transition-colors hover:text-[#111111]"
                  >
                    <span>{category.name}</span>
                    {category.status === "coming-soon" && (
                      <span className="rounded border border-[#E5E7EB] bg-white px-1.5 py-0.5 text-[10px] font-medium text-neutral-500">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Info */}
          <div className="col-span-2 min-w-0 sm:col-span-1">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Company &amp; Legal
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 text-sm sm:grid-cols-1 sm:space-y-0.5">
              <li>
                <Link
                  href="/about"
                  className="inline-flex min-h-[44px] w-full items-center py-1 text-neutral-600 transition-colors hover:text-[#111111]"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="inline-flex min-h-[44px] w-full items-center py-1 text-neutral-600 transition-colors hover:text-[#111111]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex min-h-[44px] w-full items-center py-1 text-neutral-600 transition-colors hover:text-[#111111]"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] w-full items-center py-1 text-neutral-600 transition-colors hover:text-[#111111]"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#E5E7EB] pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {currentYear} {SITE_NAME}. All rights reserved.
          </p>
          <p>Zero server uploads. Built for speed and privacy.</p>
        </div>
      </div>
    </footer>
  );
}
