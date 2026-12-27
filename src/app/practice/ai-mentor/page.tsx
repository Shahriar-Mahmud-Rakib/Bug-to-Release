import type { Metadata } from "next";
import { AiMentorClient } from "@/components/AiMentorClient";

export const metadata: Metadata = {
  title: "AI QA Grader & Book Tutor",
  description:
    "Free-tier AI SQA Grader and Book 01 Tutor in Bangla and English.",
};

export default function AiMentorPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <AiMentorClient />
      </div>
    </div>
  );
}

