"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { CATEGORIES, TOOLS } from "@/data/tools";
import { SITE_NAME } from "@/config/site";
import { ToolIcon } from "@/components/ToolIcon";

export function Navbar() {
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const creatorTools = TOOLS.filter(
    (t) => t.category === "creator-tools" && t.status === "live"
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Compact Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex min-h-[44px] shrink-0 items-center gap-2 text-[#111111] transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111] text-xs font-bold tracking-tight text-white sm:text-sm">
            TB
          </span>
          <span className="text-base font-semibold tracking-tight sm:text-lg">
            {SITE_NAME}
          </span>
        </Link>

        {/* Desktop Category Tabs & Dropdown */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {/* Active Category with Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111]/30"
            >
              <span>Creator Tools</span>
              <span className="rounded bg-[#111111] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                Active
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-neutral-500 transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-lg">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Creator &amp; Social Media Tools
                </div>
                <div className="space-y-0.5">
                  {creatorTools.map((tool) => {
                    const isActive = pathname === `/tools/${tool.slug}`;
                    return (
                      <Link
                        key={tool.id}
                        href={`/tools/${tool.slug}`}
                        onClick={() => setDropdownOpen(false)}
                        className={`flex min-h-[44px] items-center gap-3 rounded-lg px-2.5 py-2 transition-colors ${
                          isActive
                            ? "bg-[#F9FAFB] text-[#111111]"
                            : "text-neutral-700 hover:bg-[#F9FAFB] hover:text-[#111111]"
                        }`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111111]">
                          <ToolIcon name={tool.icon} className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium leading-snug text-[#111111]">
                            {tool.shortTitle}
                          </span>
                          <span className="block truncate text-xs text-neutral-500">
                            {tool.badge}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Category Placeholders */}
          {CATEGORIES.filter((cat) => cat.status === "coming-soon").map(
            (category) => (
              <Link
                key={category.id}
                href={`/?category=${category.id}`}
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-500 transition-colors hover:bg-[#F9FAFB] hover:text-[#111111]"
              >
                <span>{category.name}</span>
                <span className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-0.5 text-[10px] font-medium text-neutral-500">
                  Soon
                </span>
              </Link>
            )
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111111] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-[#E5E7EB] bg-white px-4 py-4 md:hidden">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Creator Tools
            </span>
            <span className="rounded bg-[#111111] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
              Active
            </span>
          </div>
          <div className="space-y-1">
            {creatorTools.map((tool) => {
              const isActive = pathname === `/tools/${tool.slug}`;
              return (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#F9FAFB] text-[#111111]"
                      : "text-[#111111] hover:bg-[#F9FAFB]"
                  }`}
                >
                  <ToolIcon
                    name={tool.icon}
                    className="h-4 w-4 shrink-0 text-neutral-600"
                  />
                  <span className="min-w-0 leading-snug">{tool.shortTitle}</span>
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t border-[#E5E7EB] pt-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              More Categories
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {CATEGORIES.filter((cat) => cat.status === "coming-soon").map(
                (category) => (
                  <Link
                    key={category.id}
                    href={`/?category=${category.id}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-sm font-medium text-neutral-700"
                  >
                    <span>{category.name}</span>
                    <span className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-500">
                      Coming Soon
                    </span>
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
