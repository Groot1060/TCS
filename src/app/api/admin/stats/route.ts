import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = await getDb();
  const totalQuestions = Number(
    (await db.get<{ c: number | string }>("SELECT COUNT(*) as c FROM questions"))?.c || 0
  );
  const totalUsers = Number(
    (await db.get<{ c: number | string }>("SELECT COUNT(*) as c FROM users"))?.c || 0
  );
  const totalAttempts = Number(
    (
      await db.get<{ c: number | string }>(
        "SELECT COUNT(*) as c FROM test_attempts WHERE status = 'completed'"
      )
    )?.c || 0
  );
  const totalCoding = Number(
    (await db.get<{ c: number | string }>("SELECT COUNT(*) as c FROM coding_problems"))?.c || 0
  );

  const bySubject = await db.all(
    `SELECT s.name, s.slug, COUNT(q.id) as count,
            SUM(q.times_attempted) as attempts,
            SUM(q.times_correct) as correct
     FROM subjects s
     LEFT JOIN questions q ON q.subject_id = s.id
     GROUP BY s.id
     ORDER BY s.order_index ASC`
  );

  const mostMissed = await db.all(
    `SELECT q.id, q.question_text, q.difficulty, q.times_attempted, q.times_correct,
            s.short_name as subject, t.name as topic
     FROM questions q
     JOIN subjects s ON s.id = q.subject_id
     JOIN topics t ON t.id = q.topic_id
     WHERE q.times_attempted > 0
     ORDER BY (CAST(q.times_correct AS FLOAT) / q.times_attempted) ASC, q.times_attempted DESC
     LIMIT 10`
  );

  return NextResponse.json({
    summary: { totalQuestions, totalUsers, totalAttempts, totalCoding },
    bySubject,
    mostMissed,
  });
}
