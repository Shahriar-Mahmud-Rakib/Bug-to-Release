"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, Tag } from "lucide-react";
import { BLOG_CATEGORIES } from "@/lib/config";
import type { BlogPostMeta } from "@/lib/blog";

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
                    ? "bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-[#4F46E5]/50 hover:text-slate-900"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SQA articles..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Posts Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No articles found for &quot;{selectedCategory}&quot;
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try another category or clear your search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-[#4F46E5]"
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
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-[#4F46E5]/50 hover:shadow-md hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#4F46E5]">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500">
                  <Clock className="h-3 w-3" />
                  {post.readingTime}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold text-slate-900 transition group-hover:text-[#4F46E5] leading-snug">
                {post.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {post.description}
              </p>

              {post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-600"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>{post.date}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#4F46E5] group-hover:text-[#7C3AED]">
                  Read guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
