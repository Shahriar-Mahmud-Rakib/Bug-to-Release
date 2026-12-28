import type { Metadata } from "next";
import { PythonLabClient } from "@/components/PythonLabClient";

export const metadata: Metadata = {
  title: "Python SQA Lab (Pyodide)",
  description:
    "Run Python 3 regex, JSON payload checks, and pytest-style assertions right in your browser with Pyodide WebAssembly.",
};

export default function PythonLabPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <PythonLabClient />
      </div>
    </div>
  );
}

