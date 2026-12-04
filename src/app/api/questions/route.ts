import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const subjectSlug = searchParams.get("subject");
  const topicSlug = searchParams.get("topic");
  const difficulty = searchParams.get("difficulty");
  const sourceType = searchParams.get("sourceType");
  const q = searchParams.get("q")?.trim();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));
  const offset = (page - 1) * limit;

  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (subjectSlug && subjectSlug !== "all") {
    conditions.push("s.slug = ?");
    params.push(subjectSlug);
  }
  if (topicSlug && topicSlug !== "all") {
    conditions.push("t.slug = ?");
    params.push(topicSlug);
  }
  if (difficulty && difficulty !== "all") {
    conditions.push("q.difficulty = ?");
    params.push(difficulty);
  }
  if (sourceType && sourceType !== "all") {
    conditions.push("q.source_type = ?");
    params.push(sourceType);
  }
  if (q) {
    conditions.push("(q.question_text LIKE ? OR t.name LIKE ? OR q.explanation LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const totalRow = db
    .prepare(
      `SELECT COUNT(*) as total
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN topics t ON t.id = q.topic_id
       ${where}`
    )
    .get(...params) as { total: number };

  const questions = db
    .prepare(
      `SELECT q.*, s.name as subject_name, s.slug as subject_slug,
              t.name as topic_name, t.slug as topic_slug
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN topics t ON t.id = q.topic_id
       ${where}
       ORDER BY q.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return NextResponse.json({
    questions,
    total: totalRow.total,
    page,
    totalPages: Math.ceil(totalRow.total / limit),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      subject_id,
      topic_id,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      difficulty = "Medium",
      source_type = "Original TCS NQT-Style",
      explanation,
      shortcut = "",
    } = body;

    if (
      !subject_id ||
      !topic_id ||
      !question_text ||
      !option_a ||
      !option_b ||
      !option_c ||
      !option_d ||
      !["A", "B", "C", "D"].includes(correct_option) ||
      !explanation
    ) {
      return NextResponse.json(
        { error: "All question fields, options, valid answer key (A-D), and explanation are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO questions (
           subject_id, topic_id, question_text,
           option_a, option_b, option_c, option_d,
           correct_option, difficulty, source_type, explanation, shortcut
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        Number(subject_id),
        Number(topic_id),
        String(question_text).trim(),
        String(option_a).trim(),
        String(option_b).trim(),
        String(option_c).trim(),
        String(option_d).trim(),
        correct_option,
        difficulty,
        source_type,
        String(explanation).trim(),
        String(shortcut).trim()
      );

    return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (error) {
    console.error("Create question error:", error);
    return NextResponse.json(
      { error: "Failed to create question." },
      { status: 500 }
    );
  }
}
