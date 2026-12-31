import { NextResponse } from "next/server";
import {
  getAuthenticatedLearner,
  getOrInitUserProgressAsync,
  listLearningDaysAsync,
  saveTaskSubmissionAsync,
  saveUserProgressAsync,
} from "@/lib/learn-storage";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

interface AiEvalResult {
  passed: boolean;
  score: number;
  feedback_bn_en: string;
  tip: string;
}

async function evaluateWithGemini(
  systemPrompt: string,
  userPrompt: string
): Promise<AiEvalResult | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            maxOutputTokens: 450,
            temperature: 0.3,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AiEvalResult>;
    if (typeof parsed.passed === "boolean" && typeof parsed.score === "number") {
      return {
        passed: parsed.passed,
        score: Math.max(0, Math.min(10, Math.round(parsed.score))),
        feedback_bn_en:
          parsed.feedback_bn_en ||
          "দারুণ চেষ্টা! আপনার উত্তরটি মূল রুব্রিকের সাথে যাচাই করা হয়েছে।",
        tip:
          parsed.tip ||
          "Always include clear Expected vs Actual results and edge cases.",
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function evaluateWithGroq(
  systemPrompt: string,
  userPrompt: string
): Promise<AiEvalResult | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        max_tokens: 450,
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content?.trim() || "";
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AiEvalResult>;
    if (typeof parsed.passed === "boolean" && typeof parsed.score === "number") {
      return {
        passed: parsed.passed,
        score: Math.max(0, Math.min(10, Math.round(parsed.score))),
        feedback_bn_en:
          parsed.feedback_bn_en ||
          "ভালো উত্তর! আপনার প্র্যাকটিক্যাল সমাধানটি মূল্যায়ন করা হয়েছে।",
        tip:
          parsed.tip ||
          "Keep practicing boundary values and negative test scenarios.",
      };
    }
    return null;
  } catch {
    return null;
  }
}

function deterministicFallbackEval(
  practicalAnswer: string,
  mcqCorrect: boolean
): AiEvalResult {
  const words = practicalAnswer.trim().split(/\s+/).filter(Boolean).length;
  const passed = mcqCorrect && words >= 8;
  return {
    passed,
    score: passed ? 8 : mcqCorrect ? 5 : 4,
    feedback_bn_en: passed
      ? "অভিনন্দন! আপনার MCQ এবং প্র্যাকটিক্যাল উত্তর দুটোই সঠিক মানদণ্ড পূরণ করেছে।"
      : !mcqCorrect
      ? "MCQ উত্তরটি সঠিক হয়নি। দয়া করে সঠিক অপশনটি সিলেক্ট করে আবার সাবমিট করুন।"
      : "প্র্যাকটিক্যাল উত্তরটি আরেকটু বিস্তারিত লিখুন (কমপক্ষে ৮-১০ শব্দে স্পষ্ট উদাহরণসহ)।",
    tip: "Include concrete test inputs, expected behavior, and edge cases.",
  };
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`learn-eval:${ip}`, 25, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const learner = await getAuthenticatedLearner(request);
    if (!learner) {
      return NextResponse.json(
        { error: "Please sign in to submit and save your daily progress." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      dayNumber?: number;
      mcqSelectedIndex?: number;
      practicalAnswer?: string;
    };

    const dayNumber = Number(body.dayNumber);
    const mcqSelectedIndex =
      typeof body.mcqSelectedIndex === "number" ? body.mcqSelectedIndex : -1;
    const practicalAnswer = (body.practicalAnswer ?? "").trim();

    if (!Number.isFinite(dayNumber) || dayNumber < 1) {
      return NextResponse.json(
        { error: "Invalid day number." },
        { status: 400 }
      );
    }
    if (mcqSelectedIndex < 0) {
      return NextResponse.json(
        { error: "Please answer the Quick Concept Check (MCQ) first." },
        { status: 400 }
      );
    }
    if (practicalAnswer.length < 15) {
      return NextResponse.json(
        {
          error:
            "Please write a clear practical answer (at least 15 characters).",
        },
        { status: 400 }
      );
    }

    const [days, progress] = await Promise.all([
      listLearningDaysAsync(),
      getOrInitUserProgressAsync(learner.id, learner.email),
    ]);

    const day = days.find((d) => d.day_number === dayNumber);
    if (!day) {
      return NextResponse.json({ error: "Lesson day not found." }, { status: 404 });
    }

    if (dayNumber > progress.unlocked_day) {
      return NextResponse.json(
        { error: "Complete previous days first to unlock this day." },
        { status: 403 }
      );
    }

    if ((day.is_pro || dayNumber >= 6) && !progress.is_pro_unlocked) {
      return NextResponse.json(
        {
          error:
            "Day 6+ requires Pro Track unlock using your verified 'The First Bug' Order ID.",
        },
        { status: 403 }
      );
    }

    const mcqCorrect = mcqSelectedIndex === day.mcq_correct_index;

    const systemPrompt = `You are an SQA Mentor at Bug to Release. Evaluate a student's daily QA task strictly against the rubric.
Return ONLY valid JSON with keys:
{
  "passed": boolean,
  "score": number (0 to 10),
  "feedback_bn_en": "2-3 encouraging sentences in clear Bangla with English QA terms",
  "tip": "1 short actionable improvement tip in English"
}
Pass threshold: score >= 6 AND mcqCorrect must be true.`;

    const userPrompt = `Day ${day.day_number}: ${day.title}
MCQ Correct: ${mcqCorrect ? "YES" : "NO"}
Practical Task Prompt: ${day.practical_prompt}
Evaluation Rubric: ${day.evaluation_rubric}
Student Answer:
${practicalAnswer.slice(0, 1500)}`;

    let evaluation = await evaluateWithGemini(systemPrompt, userPrompt);
    if (!evaluation) {
      evaluation = await evaluateWithGroq(systemPrompt, userPrompt);
    }
    if (!evaluation) {
      evaluation = deterministicFallbackEval(practicalAnswer, mcqCorrect);
    }

    // Enforce MCQ correctness for passing the day
    if (!mcqCorrect) {
      evaluation.passed = false;
      if (evaluation.score > 5) evaluation.score = 5;
    }

    await saveTaskSubmissionAsync({
      user_id: learner.id,
      day_number: dayNumber,
      mcq_selected_index: mcqSelectedIndex,
      mcq_correct: mcqCorrect,
      practical_answer: practicalAnswer,
      passed: evaluation.passed,
      score: evaluation.score,
      feedback_bn_en: evaluation.feedback_bn_en,
      tip: evaluation.tip,
    });

    let updatedProgress = progress;
    let newlyCompleted = false;

    if (evaluation.passed) {
      const alreadyCompleted = progress.completed_days.includes(dayNumber);
      const completedDays = alreadyCompleted
        ? progress.completed_days
        : [...progress.completed_days, dayNumber].sort((a, b) => a - b);

      const todayStr = new Date().toISOString().slice(0, 10);
      const nextStreak =
        progress.last_completed_date === todayStr
          ? Math.max(progress.streak_count, 1)
          : progress.streak_count + 1;

      newlyCompleted = !alreadyCompleted;

      updatedProgress = await saveUserProgressAsync({
        ...progress,
        completed_days: completedDays,
        unlocked_day: Math.max(progress.unlocked_day, dayNumber + 1),
        streak_count: nextStreak,
        total_xp: alreadyCompleted
          ? progress.total_xp
          : progress.total_xp + (day.xp_reward || 50),
        last_completed_date: todayStr,
      });
    }

    return NextResponse.json({
      evaluation,
      mcqCorrect,
      newlyCompleted,
      progress: updatedProgress,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to evaluate submission.",
      },
      { status: 500 }
    );
  }
}

