import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const user = await getCurrentUser();

  const subjects = db
    .prepare(
      `SELECT s.*, COUNT(q.id) as question_count
       FROM subjects s
       LEFT JOIN questions q ON q.subject_id = s.id
       GROUP BY s.id
       ORDER BY s.order_index ASC`
    )
    .all() as Array<Record<string, unknown>>;

  const topics = db
    .prepare(
      `SELECT t.*, s.slug as subject_slug, s.name as subject_name, COUNT(q.id) as question_count
       FROM topics t
       JOIN subjects s ON s.id = t.subject_id
       LEFT JOIN questions q ON q.topic_id = t.id
       GROUP BY t.id
       ORDER BY s.order_index ASC, t.id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  const mockTests = db
    .prepare("SELECT * FROM mock_tests WHERE is_active = 1 ORDER BY id ASC")
    .all() as Array<Record<string, unknown>>;

  const completedMocks = user
    ? (db
        .prepare(
          `SELECT mock_test_id, MAX(score_percentage) as best_score, COUNT(*) as attempts
           FROM test_attempts
           WHERE user_id = ? AND status = 'completed' AND mock_test_id IS NOT NULL
           GROUP BY mock_test_id`
        )
        .all(user.id) as Array<{
        mock_test_id: number;
        best_score: number;
        attempts: number;
      }>)
    : [];

  const totalQuestionsRow = db
    .prepare("SELECT COUNT(*) as total FROM questions")
    .get() as { total: number };

  return NextResponse.json({
    subjects,
    topics,
    mockTests,
    completedMocks,
    totalQuestions: totalQuestionsRow.total,
  });
}
