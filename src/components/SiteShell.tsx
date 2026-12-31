"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BrandSupportPill } from "@/components/BrandSupportPill";
import { LabAutoSync } from "@/components/LabAutoSync";

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isAiMentor = pathname === "/practice/ai-mentor";

  if (isAdmin) {
    return <div className="min-h-screen bg-[#F8FAFC]">{children}</div>;
  }

  return (
    <>
      <Navbar />
      <LabAutoSync />
      <main className="flex-1">{children}</main>
      <Footer compact={isAiMentor} />
      {!isAiMentor && <BrandSupportPill />}
    </>
  );
}

