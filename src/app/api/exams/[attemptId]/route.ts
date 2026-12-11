import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, updateUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";

interface AnswerEntry {
  selected?: "A" | "B" | "C" | "D" | null;
  markedForReview?: boolean;
  visited?: boolean;
  timeSpent?: number;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const db = await getDb();

  const attempt = await db.get<Record<string, unknown>>(
    "SELECT * FROM test_attempts WHERE id = ? AND user_id = ?",
    Number(attemptId),
    user.id
  );

  if (!attempt) {
    return NextResponse.json({ error: "Test attempt not found." }, { status: 404 });
  }

  const questionIds = JSON.parse(String(attempt.question_ids_json || "[]")) as number[];
  const placeholders = questionIds.map(() => "?").join(",");
  const rawQuestions =
    questionIds.length > 0
      ? await db.all<Record<string, unknown>>(
          `SELECT q.*, s.name as subject_name, s.short_name as subject_short, s.slug as subject_slug,
                  t.name as topic_name, t.slug as topic_slug
           FROM questions q
           JOIN subjects s ON s.id = q.subject_id
           JOIN topics t ON t.id = q.topic_id
           WHERE q.id IN (${placeholders})`,
          ...questionIds
        )
      : [];

  const qMap = new Map<number, Record<string, unknown>>();
  rawQuestions.forEach((q) => qMap.set(Number(q.id), q));

  const isCompleted = attempt.status === "completed";
  const orderedQuestions = questionIds
    .map((id) => qMap.get(id))
    .filter(Boolean)
    .map((q) => {
      if (isCompleted) return q;
      const safeQuestion = { ...q! };
      delete safeQuestion.correct_option;
      delete safeQuestion.explanation;
      delete safeQuestion.shortcut;
      return safeQuestion;
    });

  const parsedConfig = JSON.parse(String(attempt.config_json || "{}"));
  const codingIds = Array.isArray(parsedConfig.codingProblemIds)
    ? (parsedConfig.codingProblemIds as number[])
    : [];

  let codingProblems: Array<Record<string, unknown>> = [];
  if (codingIds.length > 0) {
    const cPlaceholders = codingIds.map(() => "?").join(",");
    const rawCoding = await db.all<Record<string, unknown>>(
      `SELECT id, slug, title, difficulty, topic, description,
              input_format, output_format, constraints,
              sample_input, sample_output,
              starter_python, starter_java, starter_cpp
              ${isCompleted ? ", solution_explanation" : ""}
       FROM coding_problems
       WHERE id IN (${cPlaceholders})`,
      ...codingIds
    );
    const cMap = new Map(rawCoding.map((c) => [Number(c.id), c]));
    codingProblems = codingIds.map((id) => cMap.get(id)).filter(Boolean) as Array<
      Record<string, unknown>
    >;
  }

  return NextResponse.json({
    attempt: {
      ...attempt,
      config: parsedConfig,
      answers: JSON.parse(String(attempt.answers_json || "{}")),
      sectionBreakdown: JSON.parse(String(attempt.section_breakdown_json || "[]")),
      topicBreakdown: JSON.parse(String(attempt.topic_breakdown_json || "[]")),
      difficultyBreakdown: JSON.parse(
        String(attempt.difficulty_breakdown_json || "[]")
      ),
    },
    questions: orderedQuestions,
    codingProblems,
    candidate: {
      name: user.name,
      email: user.email,
      targetRole: user.target_role,
    },
  });
}

// Auto-save progress
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const { answers, timeTakenSeconds } = await req.json();
  const db = await getDb();

  const attempt = await db.get<{ status: string }>(
    "SELECT status FROM test_attempts WHERE id = ? AND user_id = ?",
    Number(attemptId),
    user.id
  );

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }
  if (attempt.status === "completed") {
    return NextResponse.json(
      { error: "Cannot modify a completed test." },
      { status: 400 }
    );
  }

  await db.run(
    `UPDATE test_attempts
     SET answers_json = ?, time_taken_seconds = ?
     WHERE id = ? AND user_id = ?`,
    JSON.stringify(answers || {}),
    Math.max(0, Number(timeTakenSeconds || 0)),
    Number(attemptId),
    user.id
  );

  return NextResponse.json({ saved: true });
}

// Submit and evaluate exam
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = await req.json();
  const answersMap = (body.answers || {}) as Record<string, AnswerEntry>;
  const codingResults = body.codingResults || null;
  const timeTakenSeconds = Math.max(0, Number(body.timeTakenSeconds || 0));

  const db = await getDb();
  const attempt = await db.get<Record<string, unknown>>(
    "SELECT * FROM test_attempts WHERE id = ? AND user_id = ?",
    Number(attemptId),
    user.id
  );

  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }

  if (attempt.status === "completed") {
    return NextResponse.json({ alreadyCompleted: true, attemptId: Number(attemptId) });
  }

  const questionIds = JSON.parse(String(attempt.question_ids_json || "[]")) as number[];
  const placeholders = questionIds.map(() => "?").join(",");
  const questions =
    questionIds.length > 0
      ? await db.all<{
          id: number;
          correct_option: string;
          difficulty: string;
          subject_name: string;
          subject_short: string;
          topic_name: string;
        }>(
          `SELECT q.id, q.correct_option, q.difficulty, s.name as subject_name, s.short_name as subject_short, t.name as topic_name
           FROM questions q
           JOIN subjects s ON s.id = q.subject_id
           JOIN topics t ON t.id = q.topic_id
           WHERE q.id IN (${placeholders})`,
          ...questionIds
        )
      : [];

  const qMap = new Map(questions.map((q) => [Number(q.id), q]));

  let attemptedCount = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const secStats = new Map<
    string,
    { name: string; total: number; attempted: number; correct: number; incorrect: number; timeSpent: number }
  >();
  const topicStats = new Map<
    string,
    { name: string; subject: string; total: number; attempted: number; correct: number; incorrect: number; timeSpent: number }
  >();
  const diffStats = new Map<
    string,
    { difficulty: string; total: number; attempted: number; correct: number }
  >();

  try {
    await db.transaction(async (tx) => {
      for (const qId of questionIds) {
        const q = qMap.get(qId);
        if (!q) continue;

        const entry = answersMap[String(qId)] || {};
        const selected = entry.selected || null;
        const marked = entry.markedForReview ? 1 : 0;
        const timeSpent = Math.max(0, Number(entry.timeSpent || 0));
        const isAttempted = selected !== null;
        const isCorrect = isAttempted && selected === q.correct_option ? 1 : 0;

        if (!isAttempted) {
          unattemptedCount++;
        } else {
          attemptedCount++;
          if (isCorrect) correctCount++;
          else incorrectCount++;
        }

        await tx.run(
          `INSERT INTO user_answers (attempt_id, user_id, question_id, selected_option, is_correct, marked_for_review, time_spent_seconds)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          Number(attemptId),
          user.id,
          qId,
          selected,
          isCorrect,
          marked,
          timeSpent
        );

        if (isAttempted) {
          await tx.run(
            `UPDATE questions
             SET times_attempted = times_attempted + 1,
                 times_correct = times_correct + ?
             WHERE id = ?`,
            isCorrect,
            qId
          );
          if (!isCorrect) {
            await tx.run(
              `INSERT INTO mistake_book (user_id, question_id, selected_option, attempt_count, is_mastered, last_attempted_at)
               VALUES (?, ?, ?, 1, 0, datetime('now'))
               ON CONFLICT(user_id, question_id) DO UPDATE SET
                 selected_option = excluded.selected_option,
                 attempt_count = mistake_book.attempt_count + 1,
                 is_mastered = 0,
                 last_attempted_at = datetime('now')`,
              user.id,
              qId,
              selected
            );
          }
        }

        const sec = secStats.get(q.subject_short) || {
          name: q.subject_short,
          total: 0,
          attempted: 0,
          correct: 0,
          incorrect: 0,
          timeSpent: 0,
        };
        sec.total++;
        if (isAttempted) sec.attempted++;
        if (isCorrect) sec.correct++;
        else if (isAttempted) sec.incorrect++;
        sec.timeSpent += timeSpent;
        secStats.set(q.subject_short, sec);

        const top = topicStats.get(q.topic_name) || {
          name: q.topic_name,
          subject: q.subject_short,
          total: 0,
          attempted: 0,
          correct: 0,
          incorrect: 0,
          timeSpent: 0,
        };
        top.total++;
        if (isAttempted) top.attempted++;
        if (isCorrect) top.correct++;
        else if (isAttempted) top.incorrect++;
        top.timeSpent += timeSpent;
        topicStats.set(q.topic_name, top);

        const dif = diffStats.get(q.difficulty) || {
          difficulty: q.difficulty,
          total: 0,
          attempted: 0,
          correct: 0,
        };
        dif.total++;
        if (isAttempted) dif.attempted++;
        if (isCorrect) dif.correct++;
        diffStats.set(q.difficulty, dif);
      }

      const totalQ = questionIds.length;
      const scorePct =
        totalQ > 0 ? Math.round((correctCount / totalQ) * 1000) / 10 : 0;

      const sectionBreakdown = Array.from(secStats.values()).map((s) => ({
        ...s,
        accuracy: s.attempted > 0 ? Math.round((s.correct / s.attempted) * 1000) / 10 : 0,
      }));
      const topicBreakdown = Array.from(topicStats.values()).map((t) => ({
        ...t,
        accuracy: t.attempted > 0 ? Math.round((t.correct / t.attempted) * 1000) / 10 : 0,
      }));
      const difficultyBreakdown = Array.from(diffStats.values()).map((d) => ({
        ...d,
        accuracy: d.attempted > 0 ? Math.round((d.correct / d.attempted) * 1000) / 10 : 0,
      }));

      const existingConfig = JSON.parse(String(attempt.config_json || "{}"));
      if (codingResults && typeof codingResults === "object") {
        existingConfig.codingResults = codingResults;
      }

      await tx.run(
        `UPDATE test_attempts
         SET status = 'completed',
             attempted_count = ?,
             correct_count = ?,
             incorrect_count = ?,
             unattempted_count = ?,
             score_percentage = ?,
             time_taken_seconds = ?,
             config_json = ?,
             answers_json = ?,
             section_breakdown_json = ?,
             topic_breakdown_json = ?,
             difficulty_breakdown_json = ?,
             completed_at = datetime('now')
         WHERE id = ? AND user_id = ?`,
        attemptedCount,
        correctCount,
        incorrectCount,
        unattemptedCount,
        scorePct,
        timeTakenSeconds,
        JSON.stringify(existingConfig),
        JSON.stringify(answersMap),
        JSON.stringify(sectionBreakdown),
        JSON.stringify(topicBreakdown),
        JSON.stringify(difficultyBreakdown),
        Number(attemptId),
        user.id
      );
    });

    await updateUserStreak(user.id);

    const totalQ = questionIds.length;
    const scorePct =
      totalQ > 0 ? Math.round((correctCount / totalQ) * 1000) / 10 : 0;

    return NextResponse.json({
      attemptId: Number(attemptId),
      scorePercentage: scorePct,
      correctCount,
      incorrectCount,
      unattemptedCount,
    });
  } catch (err) {
    console.error("Submit exam error:", err);
    return NextResponse.json(
      { error: "Failed to evaluate examination." },
      { status: 500 }
    );
  }
}
