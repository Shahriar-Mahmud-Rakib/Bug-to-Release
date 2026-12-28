import type { Metadata } from "next";
import { AutomationRepoClient } from "@/components/AutomationRepoClient";

export const metadata: Metadata = {
  title: "GitHub Actions Playwright Verifier",
  description:
    "Verify your public GitHub Playwright E2E test suite via GitHub Actions and earn your Automation Verified badge.",
};

export default function AutomationRepoPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <AutomationRepoClient />
      </div>
    </div>
  );
}

