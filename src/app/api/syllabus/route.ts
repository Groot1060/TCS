import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const db = await getDb();
  const user = await getCurrentUser();

  const subjects = (
    await db.all<Record<string, unknown>>(
      `SELECT s.*, COUNT(q.id) as question_count
       FROM subjects s
       LEFT JOIN questions q ON q.subject_id = s.id
       GROUP BY s.id
       ORDER BY s.order_index ASC`
    )
  ).map((s) => ({ ...s, question_count: Number(s.question_count || 0) }));

  const topics = (
    await db.all<Record<string, unknown>>(
      `SELECT t.*, s.slug as subject_slug, s.name as subject_name, COUNT(q.id) as question_count
       FROM topics t
       JOIN subjects s ON s.id = t.subject_id
       LEFT JOIN questions q ON q.topic_id = t.id
       GROUP BY t.id, s.slug, s.name, s.order_index
       ORDER BY s.order_index ASC, t.id ASC`
    )
  ).map((t) => ({ ...t, question_count: Number(t.question_count || 0) }));

  const mockTests = await db.all<Record<string, unknown>>(
    "SELECT * FROM mock_tests WHERE is_active = 1 ORDER BY id ASC"
  );

  const completedMocks = user
    ? (
        await db.all<{
          mock_test_id: number;
          best_score: number;
          attempts: number | string;
        }>(
          `SELECT mock_test_id, MAX(score_percentage) as best_score, COUNT(*) as attempts
           FROM test_attempts
           WHERE user_id = ? AND status = 'completed' AND mock_test_id IS NOT NULL
           GROUP BY mock_test_id`,
          user.id
        )
      ).map((cm) => ({
        mock_test_id: Number(cm.mock_test_id),
        best_score: Number(cm.best_score || 0),
        attempts: Number(cm.attempts || 0),
      }))
    : [];

  const totalQuestionsRow = await db.get<{ total: number | string }>(
    "SELECT COUNT(*) as total FROM questions"
  );

  return NextResponse.json({
    subjects,
    topics,
    mockTests,
    completedMocks,
    totalQuestions: Number(totalQuestionsRow?.total || 0),
  });
}
