"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Clock, Search, ShieldCheck, X } from "lucide-react";
import {
  CATEGORIES,
  TOOLS,
  type CategoryId,
} from "@/data/tools";
import {
  SITE_NAME,
  SITE_PRIVACY_BADGE,
  SITE_TAGLINE,
} from "@/config/site";
import { ToolIcon } from "@/components/ToolIcon";

function CategoryParamObserver({
  onParamChange,
}: {
  onParamChange: (category: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const rawUrlCategory = searchParams.get("category");

  useEffect(() => {
    onParamChange(rawUrlCategory);
  }, [rawUrlCategory, onParamChange]);

  return null;
}

export function HomeToolbox() {
  const [rawUrlCategory, setRawUrlCategory] = useState<string | null>(null);
  const validUrlCategory = CATEGORIES.some((c) => c.id === rawUrlCategory)
    ? (rawUrlCategory as CategoryId)
    : null;

  const [query, setQuery] = useState("");
  const [categoryOverride, setCategoryOverride] = useState<{
    forUrlParam: string | null;
    value: CategoryId | "all";
  } | null>(null);

  const selectedCategory: CategoryId | "all" =
    categoryOverride && categoryOverride.forUrlParam === rawUrlCategory
      ? categoryOverride.value
      : (validUrlCategory ?? "all");

  const setSelectedCategory = (value: CategoryId | "all") => {
    setCategoryOverride({ forUrlParam: rawUrlCategory, value });
  };

  const activeCategoryConfig = useMemo(() => {
    if (selectedCategory === "all") return null;
    return CATEGORIES.find((c) => c.id === selectedCategory) ?? null;
  }, [selectedCategory]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCategory =
        selectedCategory === "all" || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q)) ||
        tool.badge.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
      <Suspense fallback={null}>
        <CategoryParamObserver onParamChange={setRawUrlCategory} />
      </Suspense>
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-medium text-[#111111]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{SITE_PRIVACY_BADGE}</span>
        </div>

        <h1 className="break-words text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl md:text-4xl lg:text-5xl">
          {SITE_NAME}: Fast, zero-upload tools for modern creators.
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base md:text-lg">
          {SITE_TAGLINE}. Every utility runs instantly in your browser with no
          sign-ups, no file uploads, and zero backend tracking.
        </p>

        {/* Live Search Bar */}
        <div className="relative mx-auto mt-7 max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools (e.g. safe zone, thumbnail, chapters, tags)..."
            aria-label="Search tools"
            className="min-h-[48px] w-full rounded-xl border border-[#E5E7EB] bg-white pr-11 pl-10 text-base text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 hover:text-[#111111]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Category Filter Tabs */}
      <section aria-label="Tool categories" className="mt-8 sm:mt-10">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
              selectedCategory === "all"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#E5E7EB] bg-white text-neutral-700 hover:border-[#111111]/40 hover:text-[#111111]"
            }`}
          >
            All Live Tools ({TOOLS.filter((t) => t.status === "live").length})
          </button>

          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            const isSoon = category.status === "coming-soon";
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isSelected
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#E5E7EB] bg-white text-neutral-700 hover:border-[#111111]/40 hover:text-[#111111]"
                }`}
              >
                <span>{category.name}</span>
                {isSoon ? (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-[#F9FAFB] text-neutral-500"
                    }`}
                  >
                    Soon
                  </span>
                ) : (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                      isSelected
                        ? "bg-white text-[#111111]"
                        : "bg-[#111111] text-white"
                    }`}
                  >
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tools Grid */}
      <section aria-label="Available tools" className="mt-8">
        {activeCategoryConfig?.status === "coming-soon" &&
        filteredTools.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-8 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111111]">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-[#111111]">
              {activeCategoryConfig.fullName} — Coming Soon
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {activeCategoryConfig.description}
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory("creator-tools")}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <span>Browse Active Creator Tools</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-8 text-center">
            <h2 className="text-base font-semibold text-[#111111]">
              No matching tools found
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              Try searching for &ldquo;Shorts&rdquo;, &ldquo;Thumbnail&rdquo;,
              &ldquo;Chapters&rdquo;, or &ldquo;Counter&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
              className="mt-4 min-h-[44px] rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#111111] hover:border-[#111111]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {filteredTools.map((tool) => {
              const isComingSoon = tool.status === "coming-soon";
              const categoryMeta = CATEGORIES.find(
                (c) => c.id === tool.category
              );

              if (isComingSoon) {
                return (
                  <div
                    key={tool.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 opacity-80"
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-neutral-500">
                          <ToolIcon name={tool.icon} className="h-5 w-5" />
                        </span>
                        <span className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-neutral-500">
                          Coming Soon
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold text-[#111111]">
                        {tool.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  className="group flex min-w-0 flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#111111] sm:p-6"
                >
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] text-[#111111] transition-colors group-hover:bg-[#111111] group-hover:text-white">
                        <ToolIcon name={tool.icon} className="h-5 w-5" />
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-1 text-xs font-medium text-neutral-600">
                          {categoryMeta?.name}
                        </span>
                        <span className="rounded-md bg-[#111111] px-2.5 py-1 text-xs font-medium text-white">
                          {tool.badge}
                        </span>
                      </div>
                    </div>

                    <h2 className="break-words text-lg font-semibold tracking-tight text-[#111111]">
                      {tool.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-sm font-medium text-[#111111]">
                    <span>Open tool</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming Categories Roadmap */}
      <section className="mt-16 border-t border-[#E5E7EB] pt-12">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
              Toolbox Categories
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Built to expand cleanly with dedicated browser-only toolkits.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.id)}
              className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-5 text-left transition-colors hover:border-[#111111]"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#111111]">
                  {category.name}
                </span>
                {category.status === "active" ? (
                  <span className="rounded bg-[#111111] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                    Active
                  </span>
                ) : (
                  <span className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-500">
                    Coming Soon
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-neutral-600">
                {category.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
