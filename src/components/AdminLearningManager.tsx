"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { LearningDay } from "@/lib/learn-seed";

interface AdminLearningManagerProps {
  onToast: (msg: string) => void;
}

export function AdminLearningManager({ onToast }: AdminLearningManagerProps) {
  const [days, setDays] = useState<LearningDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [dayNumber, setDayNumber] = useState("8");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Manual QA");
  const [lessonContent, setLessonContent] = useState("");
  const [mcqQuestion, setMcqQuestion] = useState("");
  const [mcqOptionsText, setMcqOptionsText] = useState("");
  const [mcqCorrectIndex, setMcqCorrectIndex] = useState("0");
  const [mcqExplanation, setMcqExplanation] = useState("");
  const [practicalPrompt, setPracticalPrompt] = useState("");
  const [evaluationRubric, setEvaluationRubric] = useState("");
  const [isPro, setIsPro] = useState(true);
  const [xpReward, setXpReward] = useState("50");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadDays() {
    setLoading(true);
    try {
      const res = await fetch("/api/learn/days");
      if (res.ok) {
        const data = (await res.json()) as { days?: LearningDay[] };
        setDays(data.days ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/learn/days");
        if (res.ok && active) {
          const data = (await res.json()) as { days?: LearningDay[] };
          setDays(data.days ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function resetForm(nextDay?: number) {
    setDayNumber(String(nextDay ?? days.length + 1));
    setTitle("");
    setSubtitle("");
    setCategory("Manual QA");
    setLessonContent("");
    setMcqQuestion("");
    setMcqOptionsText("");
    setMcqCorrectIndex("0");
    setMcqExplanation("");
    setPracticalPrompt("");
    setEvaluationRubric("");
    setIsPro((nextDay ?? days.length + 1) >= 6);
    setXpReward("50");
    setError("");
  }

  function startEdit(d: LearningDay) {
    setDayNumber(String(d.day_number));
    setTitle(d.title);
    setSubtitle(d.subtitle);
    setCategory(d.category);
    setLessonContent(d.lesson_content);
    setMcqQuestion(d.mcq_question);
    setMcqOptionsText(d.mcq_options.join("\n"));
    setMcqCorrectIndex(String(d.mcq_correct_index));
    setMcqExplanation(d.mcq_explanation);
    setPracticalPrompt(d.practical_prompt);
    setEvaluationRubric(d.evaluation_rubric);
    setIsPro(d.is_pro);
    setXpReward(String(d.xp_reward));
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const options = mcqOptionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/learn/days", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day_number: Number(dayNumber),
          title,
          subtitle,
          category,
          lesson_content: lessonContent,
          mcq_question: mcqQuestion,
          mcq_options: options,
          mcq_correct_index: Number(mcqCorrectIndex),
          mcq_explanation: mcqExplanation,
          practical_prompt: practicalPrompt,
          evaluation_rubric: evaluationRubric,
          is_pro: isPro,
          xp_reward: Number(xpReward),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save day.");
        return;
      }
      await loadDays();
      onToast(`Saved Day ${dayNumber}: "${title}"`);
      setShowForm(false);
    } catch {
      setError("Network error saving lesson day.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(dayNum: number) {
    if (!window.confirm(`Delete Day ${dayNum}?`)) return;
    const res = await fetch(`/api/learn/days?day=${dayNum}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadDays();
      onToast(`Deleted Day ${dayNum}.`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">
            Manage 30-Day SQA Learning Track ({days.length} Days)
          </h2>
          <p className="text-xs text-[#64748B]">
            Add or edit Day 1–30 Bangla + English micro-lessons, MCQs, and AI
            practice rubrics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
            } else {
              resetForm(days.length + 1);
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0369A1]"
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" />
              Close Editor
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add / Edit Day
            </>
          )}
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF]/40 p-5 sm:p-6 space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Day Number *
              </label>
              <input
                type="number"
                min={1}
                max={90}
                required
                value={dayNumber}
                onChange={(e) => setDayNumber(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm text-[#0F172A]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Mobile App QA & Network Throttling"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Subtitle
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
              5-Min Micro-Lesson Content (Markdown) *
            </label>
            <textarea
              rows={6}
              required
              value={lessonContent}
              onChange={(e) => setLessonContent(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 font-mono text-xs text-[#0F172A]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                MCQ Question *
              </label>
              <input
                type="text"
                required
                value={mcqQuestion}
                onChange={(e) => setMcqQuestion(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Correct Option Index (0-based)
              </label>
              <input
                type="number"
                min={0}
                max={3}
                value={mcqCorrectIndex}
                onChange={(e) => setMcqCorrectIndex(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-sm text-[#0F172A]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                MCQ Options (one per line) *
              </label>
              <textarea
                rows={4}
                required
                value={mcqOptionsText}
                onChange={(e) => setMcqOptionsText(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                MCQ Explanation
              </label>
              <textarea
                rows={4}
                value={mcqExplanation}
                onChange={(e) => setMcqExplanation(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                Practical Task Prompt *
              </label>
              <textarea
                rows={3}
                required
                value={practicalPrompt}
                onChange={(e) => setPracticalPrompt(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                AI Evaluation Rubric
              </label>
              <textarea
                rows={3}
                value={evaluationRubric}
                onChange={(e) => setEvaluationRubric(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-xs text-[#0F172A]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <input
                type="checkbox"
                checked={isPro}
                onChange={(e) => setIsPro(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1]"
              />
              PRO Day (Requires Book Order ID)
            </label>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#0F172A]">
                XP Reward:
              </label>
              <input
                type="number"
                value={xpReward}
                onChange={(e) => setXpReward(e.target.value)}
                className="w-20 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 font-mono text-xs text-[#0F172A]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0369A1] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Save Day {dayNumber}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="flex justify-center p-10">
              <Loader2 className="h-5 w-5 animate-spin text-[#0284C7]" />
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {days.map((d) => (
                <div
                  key={d.day_number}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center hover:bg-[#F8FAFC]"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] font-mono text-xs font-extrabold text-[#0369A1]">
                      D{d.day_number}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#64748B]">
                          {d.category}
                        </span>
                        {d.is_pro ? (
                          <span className="rounded-full bg-[#FEF9C3] px-2 py-0.5 font-mono text-[10px] font-bold text-[#854D0E]">
                            PRO
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                            FREE
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        {d.title}
                      </h3>
                      <p className="line-clamp-1 text-xs text-[#64748B]">
                        {d.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(d)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8] bg-[#E0F2FE] px-3 py-1.5 text-xs font-semibold text-[#0369A1]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(d.day_number)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

