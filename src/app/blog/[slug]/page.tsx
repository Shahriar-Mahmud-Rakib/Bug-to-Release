import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  List,
  User,
} from "lucide-react";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { EBOOKS } from "@/lib/config";
import { CodeBlock } from "@/components/CodeBlock";
import { NewsletterBanner } from "@/components/NewsletterBanner";

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
  };
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading article...
        </div>
      }
    >
      <BlogPostContent params={params} />
    </Suspense>
  );
}

async function BlogPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CachedBlogPost slug={slug} />;
}

async function CachedBlogPost({ slug }: { slug: string }) {
  "use cache";
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const book1 = EBOOKS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to all articles
      </Link>

      {/* Header */}
      <header className="mt-6 max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-medium text-[#4F46E5]">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {post.date}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-[#059669]">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.15]">
          {post.title}
        </h1>
        <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
          {post.description}
        </p>

        <div className="flex items-center gap-2 pt-2 text-xs text-slate-500">
          <User className="h-3.5 w-3.5 text-[#4F46E5]" />
          <span>
            Written by <strong className="text-slate-900">{post.author}</strong>
          </span>
        </div>
      </header>

      {/* Content + TOC Sidebar */}
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        {/* Main MDX Article */}
        <article className="lg:col-span-8 min-w-0">
          <div className="mdx-content rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
            <MDXRemote
              source={post.content}
              components={{
                pre: CodeBlock,
              }}
              options={{
                mdxOptions: {
                  rehypePlugins: [
                    rehypeSlug,
                    [
                      rehypePrettyCode,
                      {
                        theme: "github-dark-default",
                        keepBackground: false,
                      },
                    ],
                  ],
                },
              }}
            />
          </div>

          {/* Bottom Newsletter Banner + E-Book Promo Card */}
          <div className="mt-10 space-y-6">
            <NewsletterBanner source={`blog:${post.slug}`} />

            {book1 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                      <BookOpen className="h-3 w-3" />
                      Recommended Playbook
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">
                      {book1.title}
                    </h3>
                    <p className="text-sm text-slate-600">{book1.subtitle}</p>
                  </div>
                  <Link
                    href="/ebooks"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#4F46E5]/20 transition hover:brightness-110"
                  >
                    Get the E-Book (৳{book1.priceBdt})
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Table of Contents Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {post.headings.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <List className="h-4 w-4 text-[#4F46E5]" />
                  Table of Contents
                </div>
                <nav className="mt-4 space-y-2">
                  {post.headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={`block text-sm transition hover:text-[#4F46E5] ${
                        heading.level === 3
                          ? "pl-4 text-xs text-slate-500"
                          : "font-medium text-slate-700"
                      }`}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {post.tags.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Topics
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
