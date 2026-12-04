import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();

  const existing = db
    .prepare("SELECT * FROM questions WHERE id = ?")
    .get(Number(id)) as Record<string, unknown> | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  db.prepare(
    `UPDATE questions
     SET question_text = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?,
         correct_option = ?, difficulty = ?, source_type = ?, explanation = ?, shortcut = ?
     WHERE id = ?`
  ).run(
    body.question_text ?? existing.question_text,
    body.option_a ?? existing.option_a,
    body.option_b ?? existing.option_b,
    body.option_c ?? existing.option_c,
    body.option_d ?? existing.option_d,
    body.correct_option ?? existing.correct_option,
    body.difficulty ?? existing.difficulty,
    body.source_type ?? existing.source_type,
    body.explanation ?? existing.explanation,
    body.shortcut ?? existing.shortcut,
    Number(id)
  );

  return NextResponse.json({ updated: true });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM questions WHERE id = ?").run(Number(id));
  return NextResponse.json({ deleted: true });
}
