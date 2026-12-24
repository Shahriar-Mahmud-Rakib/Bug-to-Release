"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const HOME_FAQS = [
  {
    q: "How do I receive my e-book after paying with bKash or Rocket?",
    a: "Send the amount shown in the checkout modal, enter your Transaction ID (TrxID), and submit. Once verified (usually within 15–60 minutes), your PDF download link and bonus templates are sent directly to your Email and WhatsApp.",
  },
  {
    q: "Can I pay from outside Bangladesh?",
    a: "Yes! Click 'Card / PayPal' on Book 1 to purchase internationally via Gumroad with instant automated delivery.",
  },
  {
    q: "Is this useful for beginners as well as working QA engineers?",
    a: "Yes. Book 1 starts with systematic test design (BVA, Equivalence Partitioning, Decision Tables) and scales up to Chrome DevTools network forensics and Postman JavaScript assertions.",
  },
  {
    q: "Do I get free updates when new checklists or chapters are added?",
    a: "Yes — pay once and get all future updates to the edition you purchased at no extra cost.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1 font-mono text-xs font-semibold text-[#0369A1]">
          <HelpCircle className="h-3.5 w-3.5" />
          Common Questions
        </span>
        <h2 className="mt-3 text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="mt-10 space-y-3">
        {HOME_FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.q}
              className={`overflow-hidden rounded-2xl border transition ${
                isOpen
                  ? "border-[#38BDF8] bg-[#F0F9FF]/60 shadow-sm"
                  : "border-[#E2E8F0] bg-white hover:border-[#BAE6FD]"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
              >
                <span className="text-sm font-bold text-[#0F172A] sm:text-base">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#0284C7] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#BAE6FD]/60 px-6 py-4 text-sm leading-relaxed text-[#334155]">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

