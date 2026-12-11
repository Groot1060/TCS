import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();

  const completedAttempts = await db.all<{
    id: number;
    title: string;
    mode: string;
    total_questions: number;
    attempted_count: number;
    correct_count: number;
    incorrect_count: number;
    unattempted_count: number;
    score_percentage: number;
    time_limit_seconds: number;
    time_taken_seconds: number;
    section_breakdown_json: string;
    topic_breakdown_json: string;
    completed_at: string;
  }>(
    `SELECT id, title, mode, total_questions, attempted_count, correct_count,
            incorrect_count, unattempted_count, score_percentage,
            time_limit_seconds, time_taken_seconds,
            section_breakdown_json, topic_breakdown_json, completed_at
     FROM test_attempts
     WHERE user_id = ? AND status = 'completed'
     ORDER BY completed_at DESC`,
    user.id
  );

  const inProgressAttempt = await db.get<{
    id: number;
    title: string;
    mode: string;
    total_questions: number;
    started_at: string;
  }>(
    `SELECT id, title, mode, total_questions, started_at
     FROM test_attempts
     WHERE user_id = ? AND status = 'in_progress'
     ORDER BY started_at DESC LIMIT 1`,
    user.id
  );

  const mockTestsCount = completedAttempts.filter(
    (a) => a.mode === "full_mock" || a.mode === "section_mock"
  ).length;

  const totalSolved = completedAttempts.reduce(
    (sum, a) => sum + Number(a.attempted_count || 0),
    0
  );
  const totalCorrect = completedAttempts.reduce(
    (sum, a) => sum + Number(a.correct_count || 0),
    0
  );
  const totalIncorrect = completedAttempts.reduce(
    (sum, a) => sum + Number(a.incorrect_count || 0),
    0
  );

  const avgScore =
    completedAttempts.length > 0
      ? Math.round(
          (completedAttempts.reduce((s, a) => s + Number(a.score_percentage || 0), 0) /
            completedAttempts.length) *
            10
        ) / 10
      : 0;

  const highestScore =
    completedAttempts.length > 0
      ? Math.max(...completedAttempts.map((a) => Number(a.score_percentage || 0)))
      : 0;

  const accuracy =
    totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 1000) / 10 : 0;

  const reviewedRow = await db.get<{ cnt: number | string }>(
    `SELECT COUNT(*) as cnt FROM user_answers WHERE user_id = ? AND marked_for_review = 1`,
    user.id
  );

  const mistakeCountRow = await db.get<{ cnt: number | string }>(
    `SELECT COUNT(*) as cnt FROM mistake_book WHERE user_id = ? AND is_mastered = 0`,
    user.id
  );

  const subjectStats = (
    await db.all<{
      id: number;
      slug: string;
      name: string;
      short_name: string;
      attempted: number | string;
      correct: number | string | null;
      avg_time: number | string | null;
    }>(
      `SELECT s.id, s.slug, s.name, s.short_name,
              COUNT(ua.id) as attempted,
              SUM(ua.is_correct) as correct,
              ROUND(AVG(ua.time_spent_seconds), 1) as avg_time
       FROM subjects s
       LEFT JOIN questions q ON q.subject_id = s.id
       LEFT JOIN user_answers ua ON ua.question_id = q.id AND ua.user_id = ? AND ua.selected_option IS NOT NULL
       GROUP BY s.id
       ORDER BY s.order_index ASC`,
      user.id
    )
  ).map((s) => ({
    ...s,
    attempted: Number(s.attempted || 0),
    correct: Number(s.correct || 0),
    avg_time: Number(s.avg_time || 0),
  }));

  const attemptedSubjects = subjectStats
    .filter((s) => s.attempted > 0)
    .map((s) => ({
      ...s,
      accuracy: Math.round((s.correct / s.attempted) * 1000) / 10,
    }));

  attemptedSubjects.sort((a, b) => b.accuracy - a.accuracy);
  const strongestSubject =
    attemptedSubjects.length > 0 ? attemptedSubjects[0].short_name : "Not yet assessed";
  const weakestSubject =
    attemptedSubjects.length > 1
      ? attemptedSubjects[attemptedSubjects.length - 1].short_name
      : attemptedSubjects.length === 1
      ? attemptedSubjects[0].short_name
      : "Not yet assessed";

  const topicStats = (
    await db.all<{
      id: number;
      slug: string;
      name: string;
      subject_name: string;
      priority: string;
      attempted: number | string;
      correct: number | string | null;
    }>(
      `SELECT t.id, t.slug, t.name, s.name as subject_name, t.priority,
              COUNT(ua.id) as attempted,
              SUM(ua.is_correct) as correct
       FROM topics t
       JOIN subjects s ON s.id = t.subject_id
       LEFT JOIN questions q ON q.topic_id = t.id
       LEFT JOIN user_answers ua ON ua.question_id = q.id AND ua.user_id = ? AND ua.selected_option IS NOT NULL
       GROUP BY t.id, s.name`,
      user.id
    )
  ).map((t) => ({
    ...t,
    attempted: Number(t.attempted || 0),
    correct: Number(t.correct || 0),
  }));

  const weakTopics = topicStats
    .filter((t) => t.attempted > 0)
    .map((t) => ({
      ...t,
      accuracy: Math.round((t.correct / t.attempted) * 1000) / 10,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 6);

  const recommendedTopics =
    weakTopics.length > 0
      ? weakTopics
      : topicStats
          .filter((t) => t.priority === "High")
          .slice(0, 6)
          .map((t) => ({ ...t, correct: 0, accuracy: 0 }));

  const totalTopicsCount = topicStats.length;
  const practicedTopicsCount = topicStats.filter((t) => t.attempted > 0).length;
  const overallProgress =
    totalTopicsCount > 0
      ? Math.min(
          100,
          Math.round((practicedTopicsCount / totalTopicsCount) * 60 + Math.min(40, completedAttempts.length * 8))
        )
      : 0;

  const codingStats = await db.get<{ solved_problems: number | string }>(
    `SELECT COUNT(DISTINCT problem_id) as solved_problems
     FROM coding_submissions
     WHERE user_id = ? AND pass_percentage = 100`,
    user.id
  );

  return NextResponse.json({
    stats: {
      mockTestsAttempted: mockTestsCount,
      totalTestsCompleted: completedAttempts.length,
      averageScore: avgScore,
      highestScore,
      accuracy,
      totalQuestionsSolved: totalSolved,
      incorrectAnswers: totalIncorrect,
      markedForReview: Number(reviewedRow?.cnt || 0),
      activeMistakes: Number(mistakeCountRow?.cnt || 0),
      strongestSubject,
      weakestSubject,
      streakDays: Number(user.streak_days || 1),
      overallProgress,
      codingSolved: Number(codingStats?.solved_problems || 0),
    },
    subjectPerformance: subjectStats.map((s) => ({
      name: s.short_name,
      fullName: s.name,
      attempted: s.attempted,
      correct: s.correct,
      accuracy:
        s.attempted > 0
          ? Math.round((s.correct / s.attempted) * 1000) / 10
          : 0,
      avgTime: s.avg_time,
    })),
    recentTests: completedAttempts.slice(0, 50).map((a) => ({
      id: Number(a.id),
      title: a.title,
      mode: a.mode,
      totalQuestions: Number(a.total_questions),
      correctCount: Number(a.correct_count),
      incorrectCount: Number(a.incorrect_count),
      scorePercentage: Number(a.score_percentage),
      timeTakenSeconds: Number(a.time_taken_seconds),
      completedAt: a.completed_at,
    })),
    scoreTrend: completedAttempts
      .slice(0, 20)
      .reverse()
      .map((a, idx) => ({
        label: `#${idx + 1}`,
        title: a.title,
        score: Number(a.score_percentage),
      })),
    recommendedTopics,
    inProgressAttempt: inProgressAttempt ?? null,
  });
}
