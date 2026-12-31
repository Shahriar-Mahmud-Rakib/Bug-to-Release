import { Suspense } from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";
import { SITE_CONFIG } from "@/lib/config";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://bug-to-release.vercel.app"
  ),
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
  },
  title: {
    default: `${SITE_CONFIG.brandName} — Practical SQA Playbooks, Guides & E-Books`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: SITE_CONFIG.tagline,
  keywords: [
    "Software Quality Assurance",
    "SQA",
    "Manual QA",
    "API Testing",
    "Postman",
    "Chrome DevTools",
    "Playwright",
    "Bug to Release",
  ],
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  authors: [{ name: SITE_CONFIG.author.name }],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-white text-[#334155] selection:bg-[#E0F2FE] selection:text-[#0369A1]"
      >
        <Suspense fallback={<div className="min-h-screen bg-white">{children}</div>}>
          <SiteShell>{children}</SiteShell>
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
