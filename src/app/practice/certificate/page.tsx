import type { Metadata } from "next";
import { CertificateClient } from "@/components/CertificateClient";

export const metadata: Metadata = {
  title: "QA Practice Lab Certificate",
  description:
    "Generate and print your Bug to Release — Certified Manual QA & Web/API Fundamentals certificate.",
};

export default function CertificatePage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <CertificateClient />
      </div>
    </div>
  );
}

