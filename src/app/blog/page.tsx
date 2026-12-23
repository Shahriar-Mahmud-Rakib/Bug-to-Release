import type { Metadata } from "next";
import { Terminal } from "lucide-react";
import { getAllPosts } from "@/lib/blog";
import { BlogListClient } from "@/components/BlogListClient";

export const metadata: Metadata = {
  title: "SQA & Engineering Blog",
  description:
    "Deep-dive guides on Manual QA, Chrome DevTools forensics, Postman API testing, Playwright automation, and security checks.",
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs text-[#4F46E5]">
          <Terminal className="h-3.5 w-3.5" />
          Bug to Release Engineering Blog
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Practical SQA Guides &amp; Teardowns
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Field notes on finding elusive defects, automating API assertions, and
          building release confidence.
        </p>
      </div>

      <div className="mt-10">
        <BlogListClient posts={posts} />
      </div>
    </div>
  );
}
