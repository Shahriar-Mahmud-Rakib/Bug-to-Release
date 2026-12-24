"use client";

import { Mail } from "lucide-react";

export function ScrollToNewsletterButton() {
  function handleClick() {
    const formEl = document.getElementById("newsletter-form");
    const inputEl = document.getElementById(
      "newsletter-email"
    ) as HTMLInputElement | null;

    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (inputEl) {
      setTimeout(() => {
        inputEl.focus({ preventScroll: true });
      }, 350);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#0369A1] hover:to-[#0284C7]"
    >
      <Mail className="h-4 w-4" />
      Subscribe to Weekly Digest
    </button>
  );
}

