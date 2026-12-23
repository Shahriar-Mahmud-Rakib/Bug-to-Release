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
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-gray-400">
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
        className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-400 transition hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to all articles
      </Link>

      {/* Header */}
      <header className="mt-6 max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-3 py-1 font-mono text-xs font-medium text-[#A78BFA]">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-gray-400">
            <Calendar className="h-3.5 w-3.5" />
            {post.date}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-[#10B981]">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl leading-[1.15]">
          {post.title}
        </h1>
        <p className="text-base leading-relaxed text-gray-300 sm:text-lg">
          {post.description}
        </p>

        <div className="flex items-center gap-2 pt-2 text-xs text-gray-400">
          <User className="h-3.5 w-3.5 text-[#818CF8]" />
          <span>
            Written by <strong className="text-gray-200">{post.author}</strong>
          </span>
        </div>
      </header>

      {/* Content + TOC Sidebar */}
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        {/* Main MDX Article */}
        <article className="lg:col-span-8 min-w-0">
          <div className="mdx-content rounded-2xl border border-[#1F2937] bg-[#111827]/70 p-6 sm:p-10">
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
              <div className="rounded-2xl border border-[#10B981]/30 bg-[#111827] p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#10B981]">
                      <BookOpen className="h-3 w-3" />
                      Recommended Playbook
                    </span>
                    <h3 className="text-xl font-bold text-white">
                      {book1.title}
                    </h3>
                    <p className="text-sm text-gray-400">{book1.subtitle}</p>
                  </div>
                  <Link
                    href="/ebooks"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/20 transition hover:brightness-110"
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
              <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-gray-400">
                  <List className="h-4 w-4 text-[#818CF8]" />
                  Table of Contents
                </div>
                <nav className="mt-4 space-y-2">
                  {post.headings.map((heading) => (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      className={`block text-sm transition hover:text-white ${
                        heading.level === 3
                          ? "pl-4 text-xs text-gray-400"
                          : "font-medium text-gray-300"
                      }`}
                    >
                      {heading.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {post.tags.length > 0 && (
              <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Topics
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[#1F2937] bg-[#0B0F19] px-2.5 py-1 font-mono text-xs text-gray-300"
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

