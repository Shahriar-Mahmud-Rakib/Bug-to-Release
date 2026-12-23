"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen, ShieldCheck } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "E-Books", href: "/ebooks" },
  { label: "Blog", href: "/blog" },
  { label: "Free Vault", href: "/#free-vault" },
  { label: "About", href: "/#about" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-[#1F2937] bg-[#0B0F19]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setOpen(false)}
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-[#1F2937] bg-[#111827] p-0.5 transition group-hover:border-[#6366F1]">
            <img
              src="/logo.png"
              alt="Bug to Release Logo"
              className="h-full w-full object-contain rounded-md"
            />
          </div>
          <span className="font-mono text-base font-bold tracking-tight text-white sm:text-lg">
            <span className="text-[#818CF8]">&lt;</span> Bug to Release{" "}
            <span className="text-[#10B981]">/&gt;</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : link.href.startsWith("/#")
                ? false
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#111827] text-white border border-[#1F2937]"
                    : "text-gray-300 hover:bg-[#111827]/70 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/admin"
            title="Admin Portal"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-2 text-xs font-mono text-gray-400 transition hover:border-[#6366F1]/50 hover:text-gray-200"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
            Admin
          </Link>
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:brightness-110"
          >
            <BookOpen className="h-4 w-4" />
            Get the QA Playbook
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-[#1F2937] bg-[#111827] p-2 text-gray-300 hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-[#1F2937] bg-[#0B0F19] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-200 hover:bg-[#111827] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-400 hover:bg-[#111827] hover:text-white"
            >
              Admin Dashboard
            </Link>
            <Link
              href="/ebooks"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#6366F1] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <BookOpen className="h-4 w-4" />
              Get the QA Playbook
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

