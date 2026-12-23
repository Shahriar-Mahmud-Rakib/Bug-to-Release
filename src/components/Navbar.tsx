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
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setOpen(false)}
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] p-0.5 transition group-hover:border-[#0284C7]">
            <img
              src="/logo.png"
              alt="Bug to Release Logo"
              className="h-full w-full object-contain rounded-md"
            />
          </div>
          <span className="font-mono text-base font-bold tracking-tight text-[#0F172A] sm:text-lg">
            <span className="text-[#0284C7]">&lt;</span> Bug to Release{" "}
            <span className="text-[#15803D]">/&gt;</span>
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
                    ? "border border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]"
                    : "text-[#334155] hover:bg-[#F0F9FF] hover:text-[#0284C7]"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-mono font-medium text-[#334155] transition hover:border-[#38BDF8] hover:text-[#0369A1]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
            Admin
          </Link>
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
          >
            <BookOpen className="h-4 w-4" />
            Get the QA Playbook
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-2 text-[#334155] hover:text-[#0F172A] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#334155] hover:bg-[#F0F9FF] hover:text-[#0284C7]"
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
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0369A1]"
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
