import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { LearningDay } from "@/lib/learn-seed";
import {
  deleteLearningDayAsync,
  listLearningDaysAsync,
  saveLearningDayAsync,
} from "@/lib/learn-storage";

export async function GET() {
  try {
    const days = await listLearningDaysAsync();
    return NextResponse.json({ days });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load days." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<LearningDay>;
    const dayNumber = Number(body.day_number);

    if (!Number.isFinite(dayNumber) || dayNumber < 1 || dayNumber > 90) {
      return NextResponse.json(
        { error: "Day number must be between 1 and 90." },
        { status: 400 }
      );
    }

    if (
      !body.title?.trim() ||
      !body.lesson_content?.trim() ||
      !body.mcq_question?.trim() ||
      !body.practical_prompt?.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Title, lesson content, MCQ question, and practical prompt are required.",
        },
        { status: 400 }
      );
    }

    const options = Array.isArray(body.mcq_options)
      ? body.mcq_options.map((o) => String(o).trim()).filter(Boolean)
      : [];
    if (options.length < 2) {
      return NextResponse.json(
        { error: "At least 2 MCQ options are required." },
        { status: 400 }
      );
    }

    const saved = await saveLearningDayAsync({
      day_number: dayNumber,
      title: body.title.trim(),
      subtitle: (body.subtitle ?? "").trim(),
      category: (body.category ?? "Manual QA").trim(),
      lesson_content: body.lesson_content.trim(),
      mcq_question: body.mcq_question.trim(),
      mcq_options: options,
      mcq_correct_index: Number(body.mcq_correct_index ?? 0),
      mcq_explanation: (body.mcq_explanation ?? "").trim(),
      practical_prompt: body.practical_prompt.trim(),
      evaluation_rubric: (
        body.evaluation_rubric ?? "Evaluate accuracy, clarity, and QA coverage."
      ).trim(),
      is_pro: body.is_pro ?? dayNumber >= 6,
      xp_reward: Number(body.xp_reward ?? 50),
    });

    return NextResponse.json({ day: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save day." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const dayNumber = Number(searchParams.get("day"));
    if (!Number.isFinite(dayNumber) || dayNumber < 1) {
      return NextResponse.json({ error: "Invalid day" }, { status: 400 });
    }
    await deleteLearningDayAsync(dayNumber);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete day." },
      { status: 500 }
    );
  }
}

