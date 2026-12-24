import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrderClient } from "@/components/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track Order & Download",
  description:
    "Track your Bug to Release e-book order status and download your verified PDF.",
};

export default function TrackOrderPage() {
  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-[#F8FAFC] to-white px-4 py-14 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl h-80 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white" />
        }
      >
        <TrackOrderClient />
      </Suspense>
    </div>
  );
}

