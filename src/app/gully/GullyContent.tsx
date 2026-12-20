"use client";

import { SERVICES_OFFERED } from "@/data/services-status";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { gullyFuse, gullyItems, getGullyHref } from "@/lib/gullySearch";
import type { GullyItem } from "@/lib/gullySearch";

const RECENT_KEY = "gully-recent";
const MAX_RECENT = 5;

function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRecentSearch(q: string) {
  const trimmed = q.trim();
  if (trimmed.length < 2) return;
  const recent = getRecentSearches().filter((r) => r !== trimmed);
  recent.unshift(trimmed);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
}
import { isOpenNow } from "@/lib/isOpenNow";
import BusinessCard from "@/components/BusinessCard";
import AskGullyAnswer from "@/components/AskGullyAnswer";
import { businesses } from "@/data/businesses";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import PortalIcon, { EmojiIcon, type PortalIconName } from "@/components/brand/PortalIcon";

const popularChips: Array<{ icon: PortalIconName; label: string; query: string }> = [
  { icon: "burger", label: "Burgers", query: "Burgers" },
  { icon: "fish", label: "Charter Fishing", query: "Charter Fishing" },
  { icon: "happyhour", label: "Happy Hour", query: "Happy Hour" },
  { icon: "taco", label: "Tacos", query: "Tacos" },
  { icon: "coffee", label: "Coffee", query: "Coffee" },
  { icon: "beach", label: "Family Friendly", query: "Family Friendly" },
  { icon: "latenight", label: "Late Night", query: "Late Night" },
  { icon: "seafood", label: "Seafood", query: "Seafood" },
  { icon: "heritage", label: "Heritage", query: "heritage" },
  { icon: "sailing", label: "Farley Boats", query: "Farley" },
];

/**
 * Question prompts for Ask Gully — each one verified to return cited
 * answers from the Claude Haiku synthesis (`/api/gully/ask`). Tapping
 * fills the input which trips the question heuristic and surfaces the
 * coral Ask Gully panel.
 *
 * Vetted 2026-04-29 against prod. Only add chips here after confirming
 * they cite ≥1 listing — otherwise tourists see "I don't have specifics"
 * which undersells the surface.
 */
const askGullyChips: Array<{ label: string; query: string }> = [
  { label: "What is Sandfest?", query: "What is Sandfest?" },
  { label: "Where can I see dolphins?", query: "Where can I see dolphins?" },
  { label: "Where can I rent a golf cart?", query: "Where can I rent a golf cart?" },
  { label: "What is the Tarpon Inn?", query: "What is the Tarpon Inn?" },
  { label: "What is a Farley Boat?", query: "What is a Farley Boat?" },
];

interface GullyContentProps {
  /**
   * Server-rendered trending row (or null when not enough data has
   * accumulated). Rendered inside the chip section when query is
   * empty. Injected from the parent server component so the DB read
   * happens server-side.
   */
  trendingSlot?: ReactNode;
}

export default function GullyContent({ trendingSlot }: GullyContentProps) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [activeCategory, setActiveCategory] = useState("All");
  const [openNow, setOpenNow] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    setRecentSearches(getRecentSearches());
    // Save initial query from URL if present
    if (initialQ.trim().length >= 2) saveRecentSearch(initialQ);
  }, [initialQ]);

  // Search across unified index. For question-form queries, strip the
  // prefix words ("what is", "where can I") and trailing "?" before
  // feeding Fuse so noise words don't dilute keyword matches. Mirrors
  // the same logic in /api/gully/ask. Without this, typing "What is
  // Sandfest?" returned 0 Fuse results even though the Heritage piece
  // is in the index.
  const fuseQuery = query
    .replace(
      /^(what|who|where|when|why|how|can|could|should|would|is|are|do|does|will|which|whose|tell me|find me|recommend|suggest|show me)\s+(is|are|does|do|can|should|would|to|me|there|any|some|the)?\s*/i,
      "",
    )
    .replace(/\?+$/, "")
    .trim();
  const fuseResults: GullyItem[] =
    query.trim().length >= 2
      ? gullyFuse.search(fuseQuery || query).map((r) => r.item)
      : [...gullyItems];

  // Open Now filter — only applies to businesses
  const afterOpenFilter = openNow
    ? fuseResults.filter((item) => {
        // Editorial + portals + delivery vendors always pass — they have
        // their own hours model (or are 24/7 like portals).
        if (
          item.type === "story" ||
          item.type === "dispatch" ||
          item.type === "portal" ||
          item.type === "delivery-vendor"
        )
          return true;
        const biz = businesses.find((b) => b.slug === item.slug);
        return biz ? isOpenNow(biz) : false;
      })
    : fuseResults;

  // Build category list from results
  const categoriesInResults = Array.from(
    new Set(
      afterOpenFilter.map((item) =>
        item.type === "story"
          ? "Heritage"
          : item.type === "dispatch"
            ? "Dispatch"
            : item.category,
      ),
    ),
  ).sort();

  // Category filter — businesses, portals, and delivery vendors all
  // share the same category namespace (e.g. "delivery", "services").
  const afterCategoryFilter =
    activeCategory === "All"
      ? afterOpenFilter
      : activeCategory === "Heritage"
        ? afterOpenFilter.filter((item) => item.type === "story")
        : activeCategory === "Dispatch"
          ? afterOpenFilter.filter((item) => item.type === "dispatch")
          : afterOpenFilter.filter(
              (item) =>
                (item.type === "business" ||
                  item.type === "portal" ||
                  item.type === "delivery-vendor") &&
                item.category === activeCategory,
            );

  // Sort: featured first, then alphabetical
  const sorted = [...afterCategoryFilter].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return a.name.localeCompare(b.name);
  });

  const hasOpenNowData = businesses.some((b) => b.hoursOfOperation);

  useEffect(() => {
    if (activeCategory !== "All" && !categoriesInResults.includes(activeCategory)) {
      setActiveCategory("All");
    }
  }, [categoriesInResults, activeCategory]);

  const storyCount = sorted.filter((i) => i.type === "story").length;
  const dispatchCount = sorted.filter((i) => i.type === "dispatch").length;
  const bizCount = sorted.filter((i) => i.type === "business").length;

  const editorialSuffix = [
    storyCount > 0 ? `${storyCount} heritage` : null,
    dispatchCount > 0 ? `${dispatchCount} dispatch` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const resultLabel =
    query.trim().length >= 2
      ? `${sorted.length} ${sorted.length === 1 ? "result" : "results"} for "${query}"${editorialSuffix ? ` (${editorialSuffix})` : ""}`
      : `${bizCount} businesses + ${storyCount} heritage + ${dispatchCount} dispatch in Port Aransas`;

  return (
    <main className="min-h-screen">
      <Navigation />

      {/* Hero — Gully character on the left, search composition on the
          right. Same character treatment as the homepage Just Gully It
          section (2026-05-07 Collie). */}
      <section className="pt-28 pb-14 hero-gradient relative overflow-hidden">
        <div className="absolute bottom-0 left-0 right-0 coral-line" />
        <div className="absolute inset-0 palm-pattern opacity-15" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Gully — left column on desktop, top on mobile */}
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <Image
                src="/icons/gully-search.svg"
                alt="Gully — Port A's local search engine"
                width={400}
                height={400}
                className="w-44 sm:w-56 lg:w-full lg:max-w-sm h-auto"
                priority
              />
            </div>

            {/* Content — right column on desktop, centered */}
            <div className="lg:col-span-8 text-center">
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-coral-500/30 bg-coral-500/10 text-coral-300 text-sm font-medium tracking-wide mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-coral-400" />
                Port A&apos;s Local Search Engine
              </div>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-sand-50 mb-3 leading-[0.95]">
                Gully
              </h1>
              <p className="text-lg text-navy-200 font-light mb-8 max-w-xl mx-auto">
                Find anything on the island. Restaurants, bars, charters, shops, history and more — just Gully it.
              </p>

              {/* Search input */}
              <div className="relative max-w-2xl mx-auto">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Gully it..."
              className="w-full pl-12 pr-4 py-4 rounded-xl text-navy-900 bg-white border border-sand-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-coral-400 text-base"
            />
          </div>

              {/* Open Now + Category filters */}
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {hasOpenNowData && (
                  <button
                    onClick={() => setOpenNow(!openNow)}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                      openNow
                        ? "bg-coral-500 text-white border-coral-500"
                        : "bg-white/10 text-sand-200 border-white/20 hover:bg-white/20"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${openNow ? "bg-white" : "bg-green-400"}`} />
                    Open Now
                  </button>
                )}
                <button
                  onClick={() => setActiveCategory("All")}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                    activeCategory === "All"
                      ? "bg-coral-500 text-white border-coral-500"
                      : "bg-white/10 text-sand-200 border-white/20 hover:bg-white/20"
                  }`}
                >
                  All
                </button>
                {categoriesInResults.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                      activeCategory === cat
                        ? "bg-coral-500 text-white border-coral-500"
                        : "bg-white/10 text-sand-200 border-white/20 hover:bg-white/20"
                    }`}
                  >
                    {cat === "Heritage" ? (
                      <span className="inline-flex items-center gap-1.5"><PortalIcon name="heritage" className="w-3.5 h-3.5" /> Heritage</span>
                    ) : cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent + Popular chips — shown only when query is empty.
          Navy bg continues the hero treatment so chip styles
          (designed for dark backgrounds) maintain contrast. */}
      {query.trim().length === 0 && (
        <section className="bg-navy-900 pb-12 relative">
          <div className="absolute inset-0 palm-pattern opacity-10" />
          <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
            {recentSearches.length > 0 && (
              <div className="mt-8 mb-6">
                <p className="text-sm font-semibold text-navy-300 uppercase tracking-wide mb-3">
                  Recent
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {recentSearches.map((r) => (
                    <button
                      key={r}
                      onClick={() => setQuery(r)}
                      className="px-4 py-2 rounded-full text-sm bg-navy-100 text-navy-600 hover:bg-coral-50 hover:text-coral-600 border border-navy-200 transition-colors cursor-pointer"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* Ask Gully prompts — questions trigger the Claude-augmented
                answer panel above results. Coral pill styling distinguishes
                these from keyword chips below. */}
            {/* Trending row — server-rendered from ask_gully_log.
                Shows only when 2+ unique questions have accumulated in
                the last 24h, otherwise renders null. */}
            {trendingSlot}

            <p className="text-sm font-semibold text-coral-300 uppercase tracking-wide mb-3 mt-8 inline-flex items-center justify-center gap-2 w-full flex-wrap">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6L12 2z" />
                <path d="M19 14l.9 2.7L22 17.5l-2.1.8L19 21l-.9-2.7L16 17.5l2.1-.8L19 14z" opacity="0.7" />
              </svg>
              Ask Gully
              <span className="text-[10px] text-navy-400 font-mono normal-case tracking-normal">
                · powered by Heye Lab
              </span>
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-2">
              {askGullyChips.map((chip) => (
                <button
                  key={chip.query}
                  onClick={() => setQuery(chip.query)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm bg-coral-500/15 text-coral-100 hover:bg-coral-500/25 hover:text-white border border-coral-400/40 transition-colors cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 shrink-0 text-coral-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6L12 2z" />
                  </svg>
                  {chip.label}
                </button>
              ))}
            </div>

            <p className="text-sm font-semibold text-navy-300 uppercase tracking-wide mb-3 mt-8">
              Or browse popular
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {popularChips.map((chip) => (
                <button
                  key={chip.query}
                  onClick={() => setQuery(chip.query)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm bg-white/10 text-sand-200 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer"
                >
                  <PortalIcon name={chip.icon} className="w-4 h-4 shrink-0" />
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Results */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Ask Gully — Claude-augmented answer when query is a question.
              Renders nothing for non-question queries. Debounced fetch
              to /api/gully/ask. Powered by Havee. */}
          <AskGullyAnswer query={query} />

          <p className="text-sm text-navy-400 mb-6">{resultLabel}</p>

          {sorted.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sorted.map((item) => {
                if (item.type === "business") {
                  return (
                    <BusinessCard
                      key={`biz-${item.slug}`}
                      business={businesses.find((b) => b.slug === item.slug)!}
                    />
                  );
                }

                // PAL portal or delivery vendor — emerald accent so they
                // visually pop as "this is a thing PAL does," distinct
                // from directory listings + editorial.
                if (
                  item.type === "portal" ||
                  item.type === "delivery-vendor"
                ) {
                  const label =
                    item.type === "portal"
                      ? "PAL"
                      : SERVICES_OFFERED
                        ? "PAL Delivery"
                        : "Eat";
                  return (
                    <Link
                      key={`${item.type}-${item.slug}`}
                      href={item.href ?? "/"}
                      className="group relative rounded-2xl bg-white border border-emerald-200 overflow-hidden card-hover"
                    >
                      <div className="h-1 bg-gradient-to-r from-emerald-500 via-coral-400 to-gold-400" />
                      <div className="p-6 sm:p-8">
                        <div className="flex items-center justify-between mb-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                            <EmojiIcon emoji={item.icon ?? ""} className="w-3.5 h-3.5" />{" "}
                            {label}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-coral-600 transition-colors mb-2">
                          {item.name}
                        </h3>
                        <p className="text-sm text-navy-500 leading-relaxed font-light line-clamp-3">
                          {item.tagline}
                        </p>
                      </div>
                    </Link>
                  );
                }

                // Island Essentials section — practical info card,
                // navy accent. Distinguished from portals/businesses
                // because the click goes to /essentials#anchor, not a
                // standalone listing page.
                if (item.type === "essentials") {
                  return (
                    <Link
                      key={`essentials-${item.slug}`}
                      href={item.href ?? "/essentials"}
                      className="group relative rounded-2xl bg-white border border-navy-200 overflow-hidden card-hover"
                    >
                      <div className="h-1 bg-gradient-to-r from-navy-700 via-navy-500 to-coral-300" />
                      <div className="p-6 sm:p-8">
                        <div className="flex items-center justify-between mb-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-navy-50 text-navy-700">
                            <EmojiIcon emoji={item.icon ?? ""} className="w-3.5 h-3.5" />{" "}
                            Essentials
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-coral-600 transition-colors mb-2">
                          {item.name}
                        </h3>
                        <p className="text-sm text-navy-500 leading-relaxed font-light line-clamp-3">
                          {item.tagline}
                        </p>
                      </div>
                    </Link>
                  );
                }

                const isDispatch = item.type === "dispatch";
                const href = isDispatch
                  ? `/dispatch/${item.slug}`
                  : `/history/${item.slug}`;
                const label = isDispatch ? "Dispatch" : "Heritage";
                const barClass = isDispatch
                  ? "h-1 bg-gradient-to-r from-coral-500 via-coral-400 to-gold-400"
                  : "h-1 bg-gradient-to-r from-navy-600 via-coral-400 to-gold-400";
                const chipClass = isDispatch
                  ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-coral-50 text-coral-600"
                  : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-navy-50 text-navy-600";

                return (
                  <Link
                    key={`${item.type}-${item.slug}`}
                    href={href}
                    className="group relative rounded-2xl bg-white border border-sand-200 overflow-hidden card-hover"
                  >
                    <div className={barClass} />
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center justify-between mb-4">
                        <span className={chipClass}>
                          <EmojiIcon emoji={item.icon ?? ""} className="w-3.5 h-3.5" /> {label}
                        </span>
                        <span className="text-xs text-navy-400">{item.readTime} read</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-coral-600 transition-colors mb-2">
                        {item.name}
                      </h3>
                      <p className="text-sm text-navy-400 leading-relaxed font-light line-clamp-2">
                        {item.tagline}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <PortalIcon name="do" className="w-16 h-16 mx-auto mb-4 text-coral-400" />
              <h2 className="font-display text-2xl font-bold text-navy-900 mb-3">
                Nothing washed up
              </h2>
              <p className="text-navy-400 mb-8 max-w-md mx-auto font-light">
                {query.trim()
                  ? `Nothing washed up for "${query}". Try Gullying something else.`
                  : "Nothing here. Try a different filter."}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/eat" className="btn-coral px-6 py-3 rounded-xl text-sm font-medium">
                  Browse Restaurants
                </Link>
                <Link href="/history" className="px-6 py-3 rounded-xl text-sm font-medium bg-navy-100 text-navy-700 hover:bg-navy-200 transition-colors">
                  Explore Heritage
                </Link>
                <Link href="/fish" className="px-6 py-3 rounded-xl text-sm font-medium bg-navy-100 text-navy-700 hover:bg-navy-200 transition-colors">
                  Find Charters
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}

