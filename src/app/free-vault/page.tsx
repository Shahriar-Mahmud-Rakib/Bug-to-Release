import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { FreeVaultLibraryClient } from "@/components/FreeVaultLibraryClient";
import { getAllFreeResourcesAsync } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Free QA Vault | Bug to Release",
  description:
    "Download free SQA checklists, Bangla interview Q&A guides, and DevTools playbooks from Bug to Release.",
};

async function FreeVaultLibraryContent() {
  "use cache";
  cacheLife("minutes");
  const all = await getAllFreeResourcesAsync();
  const active = all.filter((r) => r.isActive);
  const resources = active.length > 0 ? active : all;
  return <FreeVaultLibraryClient resources={resources} />;
}

export default function FreeVaultPage() {
  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FreeVaultLibraryContent />
      </div>
    </div>
  );
}

