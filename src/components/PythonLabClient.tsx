"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { PRACTICE_STORAGE_KEYS } from "@/lib/practice-progress";

interface PyExercise {
  id: string;
  title: string;
  description: string;
  starterCode: string;
  verifyCode: string;
}

const PYTHON_EXERCISES: PyExercise[] = [
  {
    id: "py-1",
    title: "1. Email Regex Validator",
    description:
      "Write is_valid_email(email) using Python 're' so valid emails return True and malformed ones return False.",
    starterCode: `import re

def is_valid_email(email):
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, email.strip()))

print("Valid?", is_valid_email("qa@shopkori.com"))
print("Invalid?", is_valid_email("bad-email@"))`,
    verifyCode: `
assert is_valid_email("qa@shopkori.com") is True
assert is_valid_email("user.name+1@gmail.com") is True
assert is_valid_email("bad-email@") is False
assert is_valid_email("no-domain.com") is False
`,
  },
  {
    id: "py-2",
    title: "2. BD Mobile Number Validator",
    description:
      "Write is_valid_bd_phone(phone) matching 11-digit Bangladesh mobile numbers starting with 01[3-9].",
    starterCode: `import re

def is_valid_bd_phone(phone):
    return bool(re.match(r"^01[3-9]\\d{8}$", phone.strip()))

print("01711223344 ->", is_valid_bd_phone("01711223344"))
print("01111223344 ->", is_valid_bd_phone("01111223344"))`,
    verifyCode: `
assert is_valid_bd_phone("01711223344") is True
assert is_valid_bd_phone("01987654321") is True
assert is_valid_bd_phone("01111223344") is False
assert is_valid_bd_phone("017112233") is False
`,
  },
  {
    id: "py-3",
    title: "3. ShopKori SAVE10 Discount Logic",
    description:
      "Implement calc_save10(subtotal): 10% off capped at 200 BDT when subtotal >= 1000, else 0.",
    starterCode: `def calc_save10(subtotal):
    if subtotal < 1000:
        return 0
    return min(200, round(subtotal * 0.10))

print("999 ->", calc_save10(999))
print("1200 ->", calc_save10(1200))
print("3000 ->", calc_save10(3000))`,
    verifyCode: `
assert calc_save10(999) == 0
assert calc_save10(1000) == 100
assert calc_save10(1500) == 150
assert calc_save10(3000) == 200
`,
  },
  {
    id: "py-4",
    title: "4. Parse API JSON Response Payload",
    description:
      "Write is_order_verified(json_str) using json.loads() to return True only when status == 'verified'.",
    starterCode: `import json

def is_order_verified(json_str):
    data = json.loads(json_str)
    return data.get("status") == "verified"

sample = '{"order_code": "256075", "status": "verified"}'
print("Verified?", is_order_verified(sample))`,
    verifyCode: `
assert is_order_verified('{"order_code":"256075","status":"verified"}') is True
assert is_order_verified('{"order_code":"256075","status":"pending"}') is False
`,
  },
  {
    id: "py-5",
    title: "5. Write a pytest-Style BVA Assertion",
    description:
      "Write validate_qty(qty) for REQ-04 (1..10) and test_cart_qty_bva() with boundary assertions.",
    starterCode: `def validate_qty(qty):
    return isinstance(qty, int) and 1 <= qty <= 10

def test_cart_qty_bva():
    assert validate_qty(0) is False
    assert validate_qty(1) is True
    assert validate_qty(10) is True
    assert validate_qty(11) is False
    print("All BVA assertions passed!")

test_cart_qty_bva()`,
    verifyCode: `
assert validate_qty(0) is False
assert validate_qty(1) is True
assert validate_qty(10) is True
assert validate_qty(11) is False
test_cart_qty_bva()
`,
  },
];

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (msg: string) => void }) => void;
  setStderr: (opts: { batched: (msg: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (opts?: { indexURL?: string }) => Promise<PyodideInstance>;
  }
}

export function PythonLabClient() {
  const pyodideRef = useRef<PyodideInstance | null>(null);
  const [loadingPyodide, setLoadingPyodide] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [code, setCode] = useState(PYTHON_EXERCISES[0].starterCode);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [passedMsg, setPassedMsg] = useState("");
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(PRACTICE_STORAGE_KEYS.python);
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          if (Array.isArray(parsed)) setCompletedIds(parsed);
        }
      } catch {
        // ignore
      }
    });

    let cancelled = false;
    async function initPyodide() {
      try {
        if (!window.loadPyodide) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src =
              "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () =>
              reject(new Error("Failed to load Pyodide CDN script."));
            document.body.appendChild(script);
          });
        }
        if (cancelled) return;
        if (window.loadPyodide && !pyodideRef.current) {
          pyodideRef.current = await window.loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
          });
        }
        if (!cancelled) setLoadingPyodide(false);
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to initialize Python."
          );
          setLoadingPyodide(false);
        }
      }
    }
    void initPyodide();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRun() {
    if (!pyodideRef.current) return;
    setRunning(true);
    setOutput("");
    setPassedMsg("");

    const logs: string[] = [];
    pyodideRef.current.setStdout({
      batched: (msg) => logs.push(msg),
    });
    pyodideRef.current.setStderr({
      batched: (msg) => logs.push(`[stderr] ${msg}`),
    });

    const exercise = PYTHON_EXERCISES[activeIdx];
    try {
      await pyodideRef.current.runPythonAsync(code);
      await pyodideRef.current.runPythonAsync(exercise.verifyCode);

      setOutput(logs.join("\n") || "(No stdout)");
      setPassedMsg(`✅ Exercise "${exercise.title}" passed all QA tests!`);
      setCompletedIds((prev) => {
        if (prev.includes(exercise.id)) return prev;
        const next = [...prev, exercise.id];
        try {
          localStorage.setItem(
            PRACTICE_STORAGE_KEYS.python,
            JSON.stringify(next)
          );
        } catch {
          // ignore
        }
        return next;
      });
    } catch (err) {
      logs.push(
        `❌ ${err instanceof Error ? err.message : "Python execution error"}`
      );
      setOutput(logs.join("\n"));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Practice Lab
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            In-Browser Python SQA Lab (Pyodide)
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Book 03 Preview: Run real Python 3 regex, JSON parsing &amp;
            pytest-style assertions right in your browser (৳0 server cost).
          </p>
        </div>

        <div className="rounded-2xl border border-[#BAE6FD] bg-white px-4 py-3 shadow-xs">
          <p className="font-mono text-[10px] font-bold text-[#0369A1]">
            PYTHON SOLVED
          </p>
          <p className="font-mono text-lg font-extrabold text-[#0F172A]">
            {completedIds.length} / {PYTHON_EXERCISES.length}
          </p>
        </div>
      </div>

      {loadError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {loadError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: 5 Exercises (4 cols) */}
        <div className="space-y-2.5 lg:col-span-4">
          {PYTHON_EXERCISES.map((ex, idx) => {
            const active = activeIdx === idx;
            const done = completedIds.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setCode(ex.starterCode);
                  setOutput("");
                  setPassedMsg("");
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-[#0284C7] bg-[#E0F2FE]/60 shadow-xs"
                    : "border-[#E2E8F0] bg-white hover:border-[#BAE6FD]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0F172A]">
                    {ex.title}
                  </span>
                  {done && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                  )}
                </div>
                <p className="mt-1 text-[11px] text-[#334155]">
                  {ex.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* RIGHT: Code Editor & Console (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-[#1E293B] bg-[#0F172A] p-4 shadow-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-mono font-bold text-[#22D3EE]">
                <Code2 className="h-4 w-4" />
                main.py
              </span>
              <div className="flex items-center gap-2">
                {loadingPyodide && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Loading Python WASM...
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCode(PYTHON_EXERCISES[activeIdx].starterCode);
                    setOutput("");
                    setPassedMsg("");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/15"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>
            </div>

            <textarea
              rows={9}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 focus:border-[#22D3EE] focus:outline-none"
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={loadingPyodide || running}
                onClick={handleRun}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] transition hover:bg-[#FBBF24] disabled:opacity-50"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Run &amp; Verify Python
              </button>
            </div>
          </div>

          {passedMsg && (
            <p className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-bold text-[#15803D]">
              {passedMsg}
            </p>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F172A]">
              <Terminal className="h-4 w-4 text-[#0284C7]" />
              Console Output
            </div>
            <pre className="min-h-24 overflow-x-auto bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-slate-200">
              {output || "# Click 'Run & Verify Python' to execute your code."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

