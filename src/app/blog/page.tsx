import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { Terminal } from "lucide-react";
import { getAllPostsAsync } from "@/lib/blog";
import { BlogListClient } from "@/components/BlogListClient";

export const metadata: Metadata = {
  title: "SQA & Engineering Blog",
  description:
    "Deep-dive guides on Manual QA, Chrome DevTools forensics, Postman API testing, Playwright automation, and security checks.",
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-medium text-[#0369A1]">
          <Terminal className="h-3.5 w-3.5" />
          Bug to Release Engineering Blog
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
          Practical SQA Guides &amp; Teardowns
        </h1>
        <p className="text-base leading-relaxed text-[#334155]">
          Field notes on finding elusive defects, automating API assertions, and
          building release confidence.
        </p>
      </div>

      <div className="mt-10">
        <Suspense
          fallback={
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
                />
              ))}
            </div>
          }
        >
          <DynamicBlogList />
        </Suspense>
      </div>
    </div>
  );
}

async function DynamicBlogList() {
  "use cache";
  cacheLife("minutes");
  const posts = await getAllPostsAsync();
  return <BlogListClient posts={posts} />;
}
