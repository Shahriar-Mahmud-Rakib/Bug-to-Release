"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import initSqlJs, { type QueryExecResult, type SqlJsDatabase } from "sql.js";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { PRACTICE_STORAGE_KEYS } from "@/lib/practice-progress";

interface SqlChallenge {
  id: string;
  title: string;
  description: string;
  starterSql: string;
  expectedSql: string;
}

const SEED_SQL = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT INTO users (id, name, email, status) VALUES
  (1, 'Arafat Hossain', 'arafat@shopkori.com', 'active'),
  (2, 'Nusrat Jahan', 'nusrat@shopkori.com', 'active'),
  (3, 'Sadia Islam', 'sadia@shopkori.com', 'active'),
  (4, 'Sadia Duplicate', 'sadia@shopkori.com', 'pending'),
  (5, 'Tanvir Ahmed', 'tanvir@shopkori.com', 'active'),
  (6, 'Meherun Nesa', 'meherun@shopkori.com', 'inactive');

INSERT INTO orders (id, user_id, total, status, created_at) VALUES
  (101, 1, 1200, 'delivered', '2026-12-10'),
  (102, 1, 2400, 'delivered', '2026-12-12'),
  (103, 2, 950, 'pending', '2026-12-14'),
  (104, 2, 3100, 'delivered', '2026-12-15'),
  (105, 3, 1800, 'delivered', '2026-12-18'),
  (106, 3, 600, 'cancelled', '2026-12-19'),
  (107, 1, 4500, 'delivered', '2026-12-20'),
  (108, 2, 2150, 'pending', '2026-12-21');
`;

const SQL_CHALLENGES: SqlChallenge[] = [
  {
    id: "sql-1",
    title: "1. Find all delivered orders",
    description: "Select all columns from orders where status is 'delivered'.",
    starterSql: "SELECT * FROM orders WHERE status = 'delivered';",
    expectedSql: "SELECT * FROM orders WHERE status = 'delivered';",
  },
  {
    id: "sql-2",
    title: "2. Top 5 highest-value orders",
    description:
      "Select id, total, status from orders sorted by total descending, limit 5.",
    starterSql:
      "SELECT id, total, status FROM orders ORDER BY total DESC LIMIT 5;",
    expectedSql:
      "SELECT id, total, status FROM orders ORDER BY total DESC LIMIT 5;",
  },
  {
    id: "sql-3",
    title: "3. Count orders grouped by status",
    description:
      "Return status and COUNT(*) AS total_orders grouped by status.",
    starterSql:
      "SELECT status, COUNT(*) AS total_orders FROM orders GROUP BY status;",
    expectedSql:
      "SELECT status, COUNT(*) AS total_orders FROM orders GROUP BY status;",
  },
  {
    id: "sql-4",
    title: "4. JOIN orders with customer name",
    description:
      "Return o.id, u.name, o.total, o.status by joining orders o with users u.",
    starterSql:
      "SELECT o.id, u.name, o.total, o.status FROM orders o JOIN users u ON o.user_id = u.id;",
    expectedSql:
      "SELECT o.id, u.name, o.total, o.status FROM orders o JOIN users u ON o.user_id = u.id;",
  },
  {
    id: "sql-5",
    title: "5. Find users with 0 orders (LEFT JOIN)",
    description:
      "Return u.id, u.name, u.email for users who have never placed an order.",
    starterSql:
      "SELECT u.id, u.name, u.email FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE o.id IS NULL;",
    expectedSql:
      "SELECT u.id, u.name, u.email FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE o.id IS NULL;",
  },
  {
    id: "sql-6",
    title: "6. Detect duplicate user emails (GROUP BY ... HAVING)",
    description:
      "Find email and COUNT(*) AS cnt from users having COUNT(*) > 1.",
    starterSql:
      "SELECT email, COUNT(*) AS cnt FROM users GROUP BY email HAVING COUNT(*) > 1;",
    expectedSql:
      "SELECT email, COUNT(*) AS cnt FROM users GROUP BY email HAVING COUNT(*) > 1;",
  },
];

function serializeResult(res: QueryExecResult[]): string {
  if (!res.length) return "[]";
  const rows = res[0].values.map((row) =>
    row.map((v) => String(v ?? "NULL")).join("|")
  );
  return rows.sort().join("\n");
}

export function SqlLabClient() {
  const dbRef = useRef<SqlJsDatabase | null>(null);
  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState("");
  const [activeChallengeIdx, setActiveChallengeIdx] = useState(0);
  const [sqlInput, setSqlInput] = useState(SQL_CHALLENGES[0].starterSql);
  const [results, setResults] = useState<QueryExecResult[]>([]);
  const [queryError, setQueryError] = useState("");
  const [passedMsg, setPassedMsg] = useState("");
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const initDatabase = useCallback(async () => {
    setReady(false);
    setInitError("");
    try {
      const SQL = await initSqlJs({
        locateFile: () => "/wasm/sql-wasm.wasm",
      });
      if (dbRef.current) {
        dbRef.current.close();
      }
      const db = new SQL.Database();
      db.run(SEED_SQL);
      dbRef.current = db;
      setReady(true);
    } catch (err) {
      setInitError(
        err instanceof Error ? err.message : "Failed to initialize SQLite WASM."
      );
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void initDatabase();
      try {
        const saved = localStorage.getItem(PRACTICE_STORAGE_KEYS.sql);
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          if (Array.isArray(parsed)) setCompletedIds(parsed);
        }
      } catch {
        // ignore
      }
    });
    return () => {
      dbRef.current?.close();
    };
  }, [initDatabase]);

  function handleRunQuery() {
    if (!dbRef.current) return;
    setQueryError("");
    setPassedMsg("");

    try {
      const userRes = dbRef.current.exec(sqlInput);
      setResults(userRes);

      const currentChallenge = SQL_CHALLENGES[activeChallengeIdx];
      const expectedRes = dbRef.current.exec(currentChallenge.expectedSql);
      if (serializeResult(userRes) === serializeResult(expectedRes)) {
        setPassedMsg(`✅ Challenge "${currentChallenge.title}" passed!`);
        setCompletedIds((prev) => {
          if (prev.includes(currentChallenge.id)) return prev;
          const next = [...prev, currentChallenge.id];
          try {
            localStorage.setItem(
              PRACTICE_STORAGE_KEYS.sql,
              JSON.stringify(next)
            );
          } catch {
            // ignore
          }
          return next;
        });
      }
    } catch (err) {
      setResults([]);
      setQueryError(err instanceof Error ? err.message : "SQL syntax error.");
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
            In-Browser SQLite QA Lab
          </h1>
          <p className="mt-1 text-sm text-[#334155]">
            Practice SELECT, JOIN, LEFT JOIN &amp; GROUP BY HAVING on the
            ShopKori database directly in your browser (৳0 server cost).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void initDatabase()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] hover:border-[#0284C7]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset DB
          </button>
          <div className="rounded-2xl border border-[#BAE6FD] bg-white px-4 py-2.5 shadow-xs">
            <p className="font-mono text-[10px] font-bold text-[#0369A1]">
              SQL SOLVED
            </p>
            <p className="font-mono text-base font-extrabold text-[#0F172A]">
              {completedIds.length} / {SQL_CHALLENGES.length}
            </p>
          </div>
        </div>
      </div>

      {/* Schema Reference Strip */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 font-mono text-xs text-[#0369A1]">
          <span className="font-bold">Table 1:</span> users(id, name, email,
          status)
        </div>
        <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 font-mono text-xs text-[#0369A1]">
          <span className="font-bold">Table 2:</span> orders(id, user_id,
          total, status, created_at)
        </div>
      </div>

      {initError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {initError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: 6 Graded Challenges (4 cols) */}
        <div className="space-y-2.5 lg:col-span-4">
          {SQL_CHALLENGES.map((ch, idx) => {
            const active = activeChallengeIdx === idx;
            const done = completedIds.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setActiveChallengeIdx(idx);
                  setSqlInput(ch.starterSql);
                  setPassedMsg("");
                  setQueryError("");
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-[#0284C7] bg-[#E0F2FE]/60 shadow-xs"
                    : "border-[#E2E8F0] bg-white hover:border-[#BAE6FD]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0F172A]">
                    {ch.title}
                  </span>
                  {done && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                  )}
                </div>
                <p className="mt-1 text-[11px] text-[#334155]">
                  {ch.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* RIGHT: SQL Editor & Results Table (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-[#1E293B] bg-[#0F172A] p-4 shadow-lg space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-mono font-bold text-[#22D3EE]">
                <Terminal className="h-3.5 w-3.5" />
                SQL Query Editor
              </span>
              {!ready && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Loading SQLite WASM...
                </span>
              )}
            </div>

            <textarea
              rows={4}
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-emerald-300 focus:border-[#22D3EE] focus:outline-none"
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!ready}
                onClick={handleRunQuery}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] transition hover:bg-[#FBBF24] disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                Run SQL Query
              </button>
            </div>
          </div>

          {queryError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-mono text-xs font-semibold text-rose-700">
              {queryError}
            </p>
          )}

          {passedMsg && (
            <p className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-bold text-[#15803D]">
              {passedMsg}
            </p>
          )}

          {/* Results Table */}
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs font-bold text-[#0F172A]">
              <Database className="h-4 w-4 text-[#0284C7]" />
              Query Output
            </div>
            {results.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#64748B]">
                Run a query above to inspect rows.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                    <tr>
                      {results[0].columns.map((col) => (
                        <th key={col} className="px-4 py-2.5 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {results[0].values.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#F8FAFC]">
                        {row.map((val, cIdx) => (
                          <td key={cIdx} className="px-4 py-2 text-[#0F172A]">
                            {val === null ? "NULL" : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

