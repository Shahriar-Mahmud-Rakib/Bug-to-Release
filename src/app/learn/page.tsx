import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { LearnTrackClient } from "@/components/LearnTrackClient";
import { listLearningDaysAsync } from "@/lib/learn-storage";

export const metadata: Metadata = {
  title: "30-Day Interactive SQA Mastery Track",
  description:
    "Duolingo-style progressive SQA learning track with 5-min Bangla + English lessons, MCQs, and AI-evaluated daily QA tasks.",
};

async function LearnTrackContent() {
  "use cache";
  cacheLife("minutes");
  const days = await listLearningDaysAsync();
  return <LearnTrackClient initialDays={days} />;
}

export default function LearnPage() {
  return (
    <div className="bg-[#F8FAFC] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LearnTrackContent />
      </div>
    </div>
  );
}

