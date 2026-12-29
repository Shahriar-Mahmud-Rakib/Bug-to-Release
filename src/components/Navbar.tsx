"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "30-Day Track", href: "/learn" },
  { label: "E-Books", href: "/ebooks" },
  { label: "Practice Lab", href: "/practice" },
  { label: "Blog", href: "/blog" },
  { label: "Track Order", href: "/track-order" },
  { label: "Free Vault", href: "/free-vault" },
  { label: "About", href: "/#about" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    const syncHash = () => {
      setActiveHash(window.location.hash || "");
    };
    const syncScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    syncHash();
    syncScroll();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("scroll", syncScroll);
    };
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-md transition-shadow duration-200 bg-gradient-to-r from-[#0369A1]/95 via-[#0284C7]/95 to-[#0EA5E9]/95 ${
        scrolled
          ? "border-white/30 shadow-lg shadow-sky-900/15"
          : "border-white/20 shadow-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setOpen(false)}
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-white p-0.5 shadow-sm transition group-hover:scale-105">
            <Image
              src="/logo.png"
              alt="Bug to Release Logo"
              width={36}
              height={36}
              priority
              className="h-full w-full object-contain rounded-lg"
            />
          </div>
          <span className="font-mono text-base font-bold tracking-tight text-white sm:text-lg">
            <span className="text-[#FEF08A]">&lt;</span> Bug to Release{" "}
            <span className="text-[#A7F3D0]">/&gt;</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-0.5 rounded-full bg-white/10 p-1 backdrop-blur-sm lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/" &&
                  activeHash !== "#free-vault" &&
                  activeHash !== "#about"
                : link.href.startsWith("/#")
                ? pathname === "/" && activeHash === link.href.slice(1)
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  if (link.href.startsWith("/#")) {
                    setActiveHash(link.href.slice(1));
                  } else {
                    setActiveHash("");
                  }
                }}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-[#0369A1] font-semibold shadow-sm"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center lg:flex">
          <Link
            href="/ebooks"
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-xl bg-[#FEF08A] px-3.5 py-2 text-sm font-bold text-[#0F172A] shadow-sm transition hover:bg-[#FDE047]"
          >
            <BookOpen className="h-4 w-4 text-[#0369A1]" />
            Get the QA Playbook
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/15 p-2 text-white hover:bg-white/25 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-white/20 bg-[#0369A1] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/" &&
                    activeHash !== "#free-vault" &&
                    activeHash !== "#about"
                  : link.href.startsWith("/#")
                  ? pathname === "/" && activeHash === link.href.slice(1)
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    if (link.href.startsWith("/#")) {
                      setActiveHash(link.href.slice(1));
                    } else {
                      setActiveHash("");
                    }
                    setOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-white text-[#0369A1] font-semibold"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/ebooks"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FEF08A] px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#FDE047]"
            >
              <BookOpen className="h-4 w-4 text-[#0369A1]" />
              Get the QA Playbook
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
