import type { Metadata } from "next";
import { PracticeDrillsClient } from "@/components/PracticeDrillsClient";

export const metadata: Metadata = {
  title: "EP, BVA & HTTP Status Drills",
  description:
    "Interactive Equivalence Partitioning, Boundary Value Analysis, HTTP Status Code drills, and exportable SQA CSV templates.",
};

export default function PracticeDrillsPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <PracticeDrillsClient />
      </div>
    </div>
  );
}

