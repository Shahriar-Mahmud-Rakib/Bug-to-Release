import type { Metadata } from "next";
import { BookOpen, HelpCircle, ShieldCheck, Smartphone, Globe } from "lucide-react";
import { EbookSeriesSection } from "@/components/EbookSeriesSection";
import { getPaymentConfig, EBOOKS } from "@/lib/config";

export const metadata: Metadata = {
  title: "SQA E-Books & Playbooks",
  description:
    "Practical SQA E-Books by Md. Rakibul Islam (Shahriar Mahmud) — Manual QA, Chrome DevTools, Postman API Testing, Performance, Security & Playwright Automation.",
};

const FAQS = [
  {
    q: "How do I receive my e-book after paying with bKash or Rocket?",
    a: "After submitting your Transaction ID in the checkout modal, our team verifies it (usually within 15–60 minutes) and sends the PDF download link + bonus templates directly to your Email and WhatsApp.",
  },
  {
    q: "Can I pay from outside Bangladesh?",
    a: "Yes! Click 'Card / PayPal' on any available book or the Complete Bundle to purchase internationally via Gumroad with instant automated delivery.",
  },
  {
    q: "What happens if I buy the Complete Full-Stack SQA Bundle?",
    a: "You get Book 1 (Practical Manual QA, API & DevTools Handbook) immediately upon verification, and Books 2 and 3 will be delivered automatically to your email as soon as they launch — at a 30% discount.",
  },
  {
    q: "Are code snippets, Postman collections, and templates included?",
    a: "Yes. Every playbook includes copy-pasteable checklists, Postman assertion scripts, and Notion/Markdown bug reporting templates.",
  },
];

export default function EbooksPage() {
  const payment = getPaymentConfig();
  const book1 = EBOOKS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs text-[#4F46E5]">
          <BookOpen className="h-3.5 w-3.5" />
          Bug to Release Bookstore
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Practical SQA Playbooks for Real Engineering Teams
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Skip dry academic theory. Every e-book is packed with real defect
          patterns, Chrome DevTools workflows, API assertions, and release
          checklists you can apply on Monday morning.
        </p>

        <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Smartphone className="h-3.5 w-3.5 text-[#059669]" />
            bKash &amp; Rocket (BDT)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Globe className="h-3.5 w-3.5 text-[#4F46E5]" />
            Card / PayPal via Gumroad (USD)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
            Lifetime Updates Included
          </span>
        </div>
      </div>

      {/* E-Book Series & Bundle */}
      <div className="mt-12">
        <EbookSeriesSection
          bkashNumber={payment.bkashNumber}
          rocketNumber={payment.rocketNumber}
          gumroadBook1Url={payment.gumroadBook1Url}
          gumroadBundleUrl={payment.gumroadBundleUrl}
        />
      </div>

      {/* Book 1 Chapter Preview */}
      {book1 && (
        <section className="mt-20 rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-10">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
              Inside Book 01
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Chapter-by-Chapter Preview
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Here&apos;s what you&apos;ll master inside{" "}
              <strong className="text-slate-900">{book1.title}</strong>.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {book1.chapters.map((chapter) => (
              <div
                key={chapter.number}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <span className="font-mono text-xs font-bold text-[#4F46E5]">
                  CHAPTER {chapter.number}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">
                  {chapter.title}
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                  {chapter.topics.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      <section className="mt-20">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#4F46E5]" />
          <h2 className="text-2xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <h3 className="font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
