"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Search, Tag } from "lucide-react";
import { BLOG_CATEGORIES } from "@/lib/config";
import type { BlogPostMeta } from "@/lib/blog";
import { BlogCategoryCover } from "@/components/VisualGraphics";

export function BlogListClient({ posts }: { posts: BlogPostMeta[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.description.toLowerCase().includes(q) ||
      post.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {BLOG_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-1.5 font-mono text-xs font-medium transition ${
                  active
                    ? "bg-[#0284C7] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#38BDF8] hover:text-[#0284C7]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SQA articles..."
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2 pl-9 pr-3.5 text-sm text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      {/* Posts Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-12 text-center">
          <p className="text-base font-semibold text-[#0F172A]">
            No articles found for &quot;{selectedCategory}&quot;
          </p>
          <p className="mt-1 text-sm text-[#334155]">
            Try another category or clear your search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="mt-4 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] hover:border-[#0284C7]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition hover:border-[#38BDF8] hover:-translate-y-0.5"
            >
              {post.coverImage ? (
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  width={640}
                  height={360}
                  unoptimized
                  className="h-44 w-full border-b border-[#E2E8F0] object-cover"
                />
              ) : (
                <BlogCategoryCover category={post.category} />
              )}
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0369A1]">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[#64748B]">
                    <Clock className="h-3 w-3" />
                    {post.readingTime}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold text-[#0F172A] transition group-hover:text-[#0284C7] leading-snug">
                  {post.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#334155]">
                  {post.description}
                </p>

                {post.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] text-[#64748B]"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                  <span>{post.date}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7] group-hover:text-[#0369A1]">
                    Read guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
