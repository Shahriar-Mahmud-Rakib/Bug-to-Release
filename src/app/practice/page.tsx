import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { PracticeHubClient } from "@/components/PracticeHubClient";
import { listLearningDaysAsync } from "@/lib/learn-storage";

export const metadata: Metadata = {
  title: "Interactive QA Practice Lab & 30-Day SQA Mastery Track",
  description:
    "Zero-cost interactive SQA practice lab and 30-day SQA mastery track: hunt 8 real bugs in ShopKori, solve EP/BVA & HTTP status drills, test APIs, run SQL, and get AI feedback.",
};

async function CachedPracticeHub() {
  "use cache";
  cacheLife("minutes");
  const days = await listLearningDaysAsync();
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#0F172A] py-16 text-center text-sm font-medium text-slate-300">
          Loading Practice Lab...
        </div>
      }
    >
      <PracticeHubClient initialDays={days} />
    </Suspense>
  );
}

export default function PracticeLabPage() {
  return <CachedPracticeHub />;
}
