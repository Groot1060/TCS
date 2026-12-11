import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const subjectSlug = searchParams.get("subject");
  const topicSlug = searchParams.get("topic");
  const showMastered = searchParams.get("mastered") === "true";

  const db = await getDb();
  const conditions = ["mb.user_id = ?"];
  const params: (string | number)[] = [user.id];

  if (!showMastered) {
    conditions.push("mb.is_mastered = 0");
  }
  if (subjectSlug && subjectSlug !== "all") {
    conditions.push("s.slug = ?");
    params.push(subjectSlug);
  }
  if (topicSlug && topicSlug !== "all") {
    conditions.push("t.slug = ?");
    params.push(topicSlug);
  }

  const rows = await db.all(
    `SELECT mb.id as mistake_id, mb.selected_option, mb.attempt_count,
            mb.is_difficult, mb.is_mastered, mb.personal_note, mb.last_attempted_at,
            q.id as question_id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d,
            q.correct_option, q.difficulty, q.source_type, q.explanation, q.shortcut,
            s.name as subject_name, s.slug as subject_slug,
            t.name as topic_name, t.slug as topic_slug
     FROM mistake_book mb
     JOIN questions q ON q.id = mb.question_id
     JOIN subjects s ON s.id = q.subject_id
     JOIN topics t ON t.id = q.topic_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY mb.is_difficult DESC, mb.last_attempted_at DESC`,
    ...params
  );

  return NextResponse.json({ mistakes: rows });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { mistakeId, is_difficult, is_mastered, personal_note } = await req.json();
  if (!mistakeId) {
    return NextResponse.json({ error: "mistakeId is required." }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.get<Record<string, unknown>>(
    "SELECT * FROM mistake_book WHERE id = ? AND user_id = ?",
    Number(mistakeId),
    user.id
  );

  if (!existing) {
    return NextResponse.json({ error: "Mistake entry not found." }, { status: 404 });
  }

  await db.run(
    `UPDATE mistake_book
     SET is_difficult = ?, is_mastered = ?, personal_note = ?
     WHERE id = ? AND user_id = ?`,
    typeof is_difficult === "boolean"
      ? is_difficult
        ? 1
        : 0
      : Number(existing.is_difficult),
    typeof is_mastered === "boolean"
      ? is_mastered
        ? 1
        : 0
      : Number(existing.is_mastered),
    typeof personal_note === "string"
      ? personal_note
      : String(existing.personal_note || ""),
    Number(mistakeId),
    user.id
  );

  return NextResponse.json({ updated: true });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const mistakeId = searchParams.get("id");
  if (!mistakeId) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  const db = await getDb();
  await db.run(
    "DELETE FROM mistake_book WHERE id = ? AND user_id = ?",
    Number(mistakeId),
    user.id
  );

  return NextResponse.json({ deleted: true });
}
