import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = getDb();
  const totalQuestions = (
    db.prepare("SELECT COUNT(*) as c FROM questions").get() as { c: number }
  ).c;
  const totalUsers = (
    db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }
  ).c;
  const totalAttempts = (
    db.prepare("SELECT COUNT(*) as c FROM test_attempts WHERE status = 'completed'").get() as { c: number }
  ).c;
  const totalCoding = (
    db.prepare("SELECT COUNT(*) as c FROM coding_problems").get() as { c: number }
  ).c;

  const bySubject = db
    .prepare(
      `SELECT s.name, s.slug, COUNT(q.id) as count,
              SUM(q.times_attempted) as attempts,
              SUM(q.times_correct) as correct
       FROM subjects s
       LEFT JOIN questions q ON q.subject_id = s.id
       GROUP BY s.id
       ORDER BY s.order_index ASC`
    )
    .all();

  const mostMissed = db
    .prepare(
      `SELECT q.id, q.question_text, q.difficulty, q.times_attempted, q.times_correct,
              s.short_name as subject, t.name as topic
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN topics t ON t.id = q.topic_id
       WHERE q.times_attempted > 0
       ORDER BY (CAST(q.times_correct AS FLOAT) / q.times_attempted) ASC, q.times_attempted DESC
       LIMIT 10`
    )
    .all();

  return NextResponse.json({
    summary: { totalQuestions, totalUsers, totalAttempts, totalCoding },
    bySubject,
    mostMissed,
  });
}
