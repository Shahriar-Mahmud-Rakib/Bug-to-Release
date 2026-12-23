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
    <header className="sticky top-0 z-50 border-b border-[#BAE6FD] bg-gradient-to-r from-[#F0F9FF]/95 via-white/95 to-[#FEFCE8]/90 backdrop-blur-md shadow-sm">
      {/* Top colorful accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#FACC15]" />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setOpen(false)}
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#38BDF8] bg-[#E0F2FE] p-0.5 shadow-xs transition group-hover:scale-105 group-hover:border-[#0284C7]">
            <img
              src="/logo.png"
              alt="Bug to Release Logo"
              className="h-full w-full object-contain rounded-lg"
            />
          </div>
          <span className="font-mono text-base font-bold tracking-tight text-[#0F172A] sm:text-lg">
            <span className="text-[#0284C7]">&lt;</span> Bug to Release{" "}
            <span className="text-[#15803D]">/&gt;</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 rounded-full border border-[#E2E8F0] bg-white/80 p-1 shadow-xs md:flex">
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
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#0284C7] text-white shadow-xs"
                    : "text-[#334155] hover:bg-[#E0F2FE] hover:text-[#0369A1]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/admin"
            title="Admin Portal"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-mono font-medium text-[#334155] shadow-xs transition hover:border-[#0284C7] hover:text-[#0369A1]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
            Admin
          </Link>
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-[#0284C7]/20 transition hover:from-[#0369A1] hover:to-[#0284C7]"
          >
            <BookOpen className="h-4 w-4" />
            Get the QA Playbook
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-[#BAE6FD] bg-white p-2 text-[#0369A1] shadow-xs hover:bg-[#E0F2FE] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-[#BAE6FD] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#E0F2FE] hover:text-[#0369A1]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#64748B] hover:bg-[#F0F9FF] hover:text-[#0F172A]"
            >
              Admin Dashboard
            </Link>
            <Link
              href="/ebooks"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-4 py-2.5 text-sm font-semibold text-white"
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
