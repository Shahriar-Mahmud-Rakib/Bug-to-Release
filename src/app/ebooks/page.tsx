import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { BookOpen, HelpCircle, ShieldCheck, Smartphone, Globe } from "lucide-react";
import { EbookSeriesSection } from "@/components/EbookSeriesSection";
import { FlashSaleBanner } from "@/components/FlashSaleBanner";
import { getPublicEbooksAsync } from "@/lib/catalog";
import { getPaymentConfig } from "@/lib/config";
import { getSaleEventAsync } from "@/lib/sale-events";

export const metadata: Metadata = {
  title: "SQA E-Books & Playbooks",
  description:
    "Practical SQA E-Books by Bug to Release — Manual QA, Chrome DevTools, Postman API Testing, Performance, Security & Playwright Automation.",
};

const FAQS = [
  {
    q: "How do I receive my e-book after paying with bKash or Rocket?",
    a: "After submitting your Transaction ID in the checkout modal, our team verifies it (usually within 15–60 minutes) and sends the PDF download link + bonus templates directly to your Email.",
  },
  {
    q: "Can I pay from outside Bangladesh?",
    a: "Yes! Click 'Card / PayPal' on any available book or the Complete Bundle to purchase internationally via Gumroad with instant automated delivery.",
  },
  {
    q: "What happens if I join the Complete Full-Stack SQA Bundle waitlist?",
    a: "Joining the Early-Bird Waitlist reserves your 30% bundle discount. You'll be notified by email as soon as the complete 3-book series bundle opens for checkout.",
  },
  {
    q: "Are code snippets, Postman collections, and templates included?",
    a: "Yes. Every playbook includes copy-pasteable checklists, Postman assertion scripts, and Notion/Markdown bug reporting templates.",
  },
];

export default function EbooksPage() {
  const payment = getPaymentConfig();

  return (
    <>
      <Suspense fallback={null}>
        <DynamicEbooksFlashSaleBanner />
      </Suspense>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-medium text-[#0369A1]">
          <BookOpen className="h-3.5 w-3.5" />
          Bug to Release Bookstore
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl">
          Practical SQA Playbooks for Real Engineering Teams
        </h1>
        <p className="text-base leading-relaxed text-[#334155]">
          Skip dry academic theory. Every e-book is packed with real defect
          patterns, Chrome DevTools workflows, API assertions, and release
          checklists you can apply on Monday morning.
        </p>

        <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-[#334155]">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5">
            <Smartphone className="h-3.5 w-3.5 text-[#15803D]" />
            bKash &amp; Rocket (BDT)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5">
            <Globe className="h-3.5 w-3.5 text-[#0284C7]" />
            Card / PayPal via Gumroad (USD)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#FACC15] bg-[#FEFCE8] px-3 py-1.5 text-[#713F12]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#713F12]" />
            Lifetime Updates Included
          </span>
        </div>
      </div>

      {/* Dynamic E-Book Series & Bundle */}
      <Suspense
        fallback={
          <div className="mt-12 h-96 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]" />
        }
      >
        <DynamicEbooksCatalog
          bkashNumber={payment.bkashNumber}
          rocketNumber={payment.rocketNumber}
          gumroadBook1Url={payment.gumroadBook1Url}
          gumroadBundleUrl={payment.gumroadBundleUrl}
        />
      </Suspense>

      {/* FAQs */}
      <section className="mt-20">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#0284C7]" />
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm"
            >
              <h3 className="font-semibold text-[#0F172A]">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
    </>
  );
}

async function DynamicEbooksFlashSaleBanner() {
  "use cache";
  cacheLife("minutes");
  const event = await getSaleEventAsync();
  return <FlashSaleBanner event={event} />;
}

async function DynamicEbooksCatalog({
  bkashNumber,
  rocketNumber,
  gumroadBook1Url,
  gumroadBundleUrl,
}: {
  bkashNumber: string;
  rocketNumber: string;
  gumroadBook1Url: string;
  gumroadBundleUrl: string;
}) {
  "use cache";
  cacheLife("minutes");
  const ebooks = await getPublicEbooksAsync();
  const book1 = ebooks[0];

  return (
    <>
      <div className="mt-12">
        <EbookSeriesSection
          ebooks={ebooks}
          bkashNumber={bkashNumber}
          rocketNumber={rocketNumber}
          gumroadBook1Url={gumroadBook1Url}
          gumroadBundleUrl={gumroadBundleUrl}
        />
      </div>

      {/* Book 1 Chapter Preview */}
      {book1 && book1.chapters && book1.chapters.length > 0 && (
        <section className="mt-20 rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 sm:p-10">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#15803D]">
              Inside Book 01
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#0F172A] sm:text-3xl">
              Chapter-by-Chapter Preview
            </h2>
            <p className="mt-2 text-sm text-[#334155]">
              Here&apos;s what you&apos;ll master inside{" "}
              <strong className="text-[#0F172A]">{book1.title}</strong>.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {book1.chapters.map((chapter) => (
              <div
                key={chapter.number}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
              >
                <span className="font-mono text-xs font-bold text-[#0284C7]">
                  CHAPTER {chapter.number}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[#0F172A]">
                  {chapter.title}
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs text-[#334155]">
                  {chapter.topics.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
