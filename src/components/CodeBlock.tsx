"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, Copy, Terminal } from "lucide-react";

export function CodeBlock({
  children,
  ...props
}: React.HTMLAttributes<HTMLPreElement> & { children?: ReactNode }) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = preRef.current?.innerText || "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl border border-[#1F2937] bg-[#090D16] shadow-lg">
      <div className="flex items-center justify-between border-b border-[#1F2937] bg-[#111827]/80 px-4 py-2">
        <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
          <Terminal className="h-3.5 w-3.5 text-[#818CF8]" />
          <span>snippet</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#1F2937] bg-[#0B0F19] px-2.5 py-1 font-mono text-xs text-gray-300 transition hover:border-[#6366F1] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#10B981]" />
              <span className="text-[#10B981]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre ref={preRef} {...props}>
        {children}
      </pre>
    </div>
  );
}

