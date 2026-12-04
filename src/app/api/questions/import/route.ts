import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const { format, payload } = await req.json();
    const db = getDb();

    const subjects = db
      .prepare("SELECT id, slug, name FROM subjects")
      .all() as Array<{ id: number; slug: string; name: string }>;
    const topics = db
      .prepare("SELECT id, subject_id, slug, name FROM topics")
      .all() as Array<{ id: number; subject_id: number; slug: string; name: string }>;

    let items: Array<Record<string, string>> = [];

    if (format === "json") {
      const parsed = typeof payload === "string" ? JSON.parse(payload) : payload;
      if (!Array.isArray(parsed)) {
        return NextResponse.json({ error: "JSON payload must be an array." }, { status: 400 });
      }
      items = parsed;
    } else if (format === "csv") {
      const lines = String(payload)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        return NextResponse.json(
          { error: "CSV must include a header row and at least one data row." },
          { status: 400 }
        );
      }
      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          obj[h] = cols[idx] ?? "";
        });
        items.push(obj);
      }
    } else {
      return NextResponse.json({ error: "Unsupported format. Use json or csv." }, { status: 400 });
    }

    const insertQ = db.prepare(`
      INSERT INTO questions (
        subject_id, topic_id, question_text,
        option_a, option_b, option_c, option_d,
        correct_option, difficulty, source_type, explanation, shortcut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let inserted = 0;
    let skipped = 0;

    db.exec("BEGIN TRANSACTION;");
    try {
      for (const item of items) {
        const subjMatch = subjects.find(
          (s) =>
            s.slug === item.subject_slug ||
            s.name.toLowerCase() === String(item.subject || "").toLowerCase()
        ) || subjects[0];

        const topicMatch = topics.find(
          (t) =>
            t.slug === item.topic_slug ||
            t.name.toLowerCase() === String(item.topic || "").toLowerCase()
        ) || topics.find((t) => t.subject_id === subjMatch.id)!;

        const qText = String(item.question_text || "").trim();
        const ans = String(item.correct_option || "").trim().toUpperCase();
        if (
          !qText ||
          !item.option_a ||
          !item.option_b ||
          !item.option_c ||
          !item.option_d ||
          !["A", "B", "C", "D"].includes(ans) ||
          !item.explanation
        ) {
          skipped++;
          continue;
        }

        const dup = db
          .prepare("SELECT id FROM questions WHERE question_text = ?")
          .get(qText);
        if (dup) {
          skipped++;
          continue;
        }

        insertQ.run(
          subjMatch.id,
          topicMatch.id,
          qText,
          String(item.option_a).trim(),
          String(item.option_b).trim(),
          String(item.option_c).trim(),
          String(item.option_d).trim(),
          ans,
          ["Easy", "Medium", "Hard"].includes(item.difficulty) ? item.difficulty : "Medium",
          [
            "Original TCS NQT-Style",
            "Public Previous-Year Pattern",
            "Verified Official Sample",
          ].includes(item.source_type)
            ? item.source_type
            : "Original TCS NQT-Style",
          String(item.explanation).trim(),
          String(item.shortcut || "").trim()
        );
        inserted++;
      }
      db.exec("COMMIT;");
    } catch (e) {
      db.exec("ROLLBACK;");
      throw e;
    }

    return NextResponse.json({ inserted, skipped });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json(
      { error: "Failed to import questions. Check JSON/CSV formatting." },
      { status: 400 }
    );
  }
}
