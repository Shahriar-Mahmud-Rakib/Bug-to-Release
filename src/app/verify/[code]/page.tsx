import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Award, CheckCircle2, ShieldAlert } from "lucide-react";
import { findCertificateByCode } from "@/app/api/certificates/route";

export const metadata: Metadata = {
  title: "Verify Certificate | Bug to Release",
  description:
    "Verify the authenticity of a Bug to Release Interactive SQA Practice Lab certificate.",
};

async function VerifyCertificateContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cleanCode = decodeURIComponent(code).trim().toUpperCase();
  const cert = await findCertificateByCode(cleanCode);
  const isValidFormat = /^BTR-QA-[A-Z0-9]{4,}$/.test(cleanCode);

  if (cert) {
    return (
      <div className="rounded-3xl border-2 border-[#10B981] bg-white p-6 shadow-lg sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#15803D]">
              Verified Credential
            </span>
            <h1 className="text-xl font-extrabold text-[#0F172A]">
              Valid Bug to Release Certificate
            </h1>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-sm text-[#334155]">
          <p>
            <strong className="text-[#0F172A]">Recipient:</strong>{" "}
            {cert.full_name}
          </p>
          <p>
            <strong className="text-[#0F172A]">Verification ID:</strong>{" "}
            <span className="font-mono font-bold text-[#0284C7]">
              {cert.code}
            </span>
          </p>
          <p>
            <strong className="text-[#0F172A]">Distinction:</strong> {cert.tier}
          </p>
          <p>
            <strong className="text-[#0F172A]">Practice Completion:</strong>{" "}
            {cert.practice_percent}%
          </p>
          <p>
            <strong className="text-[#0F172A]">Issued Date:</strong>{" "}
            {new Date(cert.issued_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>
    );
  }

  if (isValidFormat) {
    return (
      <div className="rounded-3xl border border-[#BAE6FD] bg-white p-6 shadow-md sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
            <Award className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-[#0F172A]">
              Certificate ID: {cleanCode}
            </h1>
            <p className="text-xs text-[#475569]">
              Matches Bug to Release SQA credential format, but no issued record
              was found in the registry yet.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-6 shadow-md sm:p-8 space-y-3">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-lg font-extrabold text-[#0F172A]">
            Invalid Verification Code
          </h1>
          <p className="text-xs text-[#475569]">
            The code &ldquo;{cleanCode}&rdquo; is not a valid Bug to Release
            certificate ID.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <div className="min-h-[70vh] bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6 space-y-6">
        <Link
          href="/practice/certificate"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Certificate Generator
        </Link>

        <Suspense
          fallback={
            <div className="h-48 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white" />
          }
        >
          <VerifyCertificateContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
