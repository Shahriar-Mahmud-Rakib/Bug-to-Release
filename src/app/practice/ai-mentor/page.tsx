import type { Metadata } from "next";
import { AiMentorClient } from "@/components/AiMentorClient";

export const metadata: Metadata = {
  title: "AI QA Grader & Book Tutor",
  description:
    "Free-tier AI SQA Grader and Book 01 Tutor in Bangla and English.",
};

export default function AiMentorPage() {
  return (
    <div className="bg-[#F8FAFC] lg:h-[calc(100dvh-64px-34px)] lg:overflow-hidden">
      <div className="mx-auto h-full max-w-7xl px-2 py-2 sm:px-4 sm:py-3">
        <AiMentorClient />
      </div>
    </div>
  );
}

