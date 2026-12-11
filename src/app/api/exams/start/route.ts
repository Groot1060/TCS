import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

interface SectionConfig {
  subjectSlug: string;
  name: string;
  count: number;
  minutes: number;
}

interface CandidateRow {
  id: number;
  topic_id: number;
  question_text: string;
}

function pickDiverseUniqueQuestions(
  candidates: CandidateRow[],
  targetCount: number,
  usedIds: Set<number>,
  usedTexts: Set<string>
): number[] {
  const byTopic = new Map<number, CandidateRow[]>();
  for (const row of candidates) {
    if (usedIds.has(row.id) || usedTexts.has(row.question_text)) continue;
    const list = byTopic.get(row.topic_id) || [];
    list.push(row);
    byTopic.set(row.topic_id, list);
  }

  const picked: number[] = [];
  const topicQueues = Array.from(byTopic.values());
  let round = 0;

  while (picked.length < targetCount) {
    let addedInRound = false;
    for (const qList of topicQueues) {
      if (picked.length >= targetCount) break;
      if (round < qList.length) {
        const item = qList[round];
        if (!usedIds.has(item.id) && !usedTexts.has(item.question_text)) {
          usedIds.add(item.id);
          usedTexts.add(item.question_text);
          picked.push(Number(item.id));
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    round++;
  }

  return picked;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      mode,
      mockTestId,
      subjectSlug,
      topicSlug,
      count = 20,
      difficulty = "Mixed",
      customSections,
      strictNoBacktrack = false,
    } = body;

    const db = await getDb();
    let title = "TCS NQT Practice Test";
    let questionIds: number[] = [];
    let timeLimitSeconds = 1800;
    const configMeta: Record<string, unknown> = {
      strictNoBacktrack: Boolean(strictNoBacktrack),
      sections: [],
    };

    if (mode === "full_mock") {
      let sections: SectionConfig[] = [];
      let totalMins = 131;
      let mockSeed = 0;
      let highProbBias = false;
      let codingCount = 0;
      let codingSectionMeta: { name: string; count: number; minutes: number } | null = null;

      if (Array.isArray(customSections) && customSections.length > 0) {
        sections = customSections;
        totalMins = sections.reduce((s, sec) => s + Number(sec.minutes || 25), 0);
        title = "Custom Configured Full Mock Test";
      } else {
        const mockRow = mockTestId
          ? await db.get<{
              id: number;
              title: string;
              config_json: string;
              total_minutes: number;
            }>("SELECT * FROM mock_tests WHERE id = ?", Number(mockTestId))
          : await db.get<{
              id: number;
              title: string;
              config_json: string;
              total_minutes: number;
            }>("SELECT * FROM mock_tests ORDER BY id ASC LIMIT 1");

        if (!mockRow) {
          return NextResponse.json(
            { error: "Mock test configuration not found." },
            { status: 404 }
          );
        }

        title = mockRow.title;
        const parsed = JSON.parse(mockRow.config_json);
        sections = parsed.sections || [];
        totalMins = Number(mockRow.total_minutes);
        configMeta.strictNoBacktrack = Boolean(parsed.strictNoBacktrack);
        mockSeed = Number(parsed.mockNumber || mockRow.id || 0);
        highProbBias = Boolean(parsed.highProbability);
        codingCount = Number(parsed.codingCount || 0);
        codingSectionMeta = parsed.codingSection || null;
      }

      const sectionRanges: Array<{
        name: string;
        subjectSlug: string;
        startIndex: number;
        endIndex: number;
        minutes: number;
      }> = [];

      const usedIds = new Set<number>();
      const usedTexts = new Set<string>();

      for (const sec of sections) {
        const candidates = highProbBias
          ? await db.all<CandidateRow>(
              `SELECT q.id, q.topic_id, q.question_text FROM questions q
               JOIN subjects s ON s.id = q.subject_id
               JOIN topics t ON t.id = q.topic_id
               WHERE s.slug = ?
                 AND q.question_text NOT LIKE '%[Practice Variant%'
                 AND q.question_text NOT LIKE '%[Case %'
                 AND q.question_text NOT LIKE '%(Set %'
               ORDER BY
                 CASE WHEN t.priority = 'High' AND ((q.id + ?) % 4 != 0) THEN 0 ELSE 1 END ASC,
                 ((CAST(q.id AS BIGINT) * 2654435761 + CAST(? AS BIGINT) * 1013904223) % 1000003) ASC`,
              sec.subjectSlug,
              mockSeed,
              mockSeed
            )
          : await db.all<CandidateRow>(
              `SELECT q.id, q.topic_id, q.question_text FROM questions q
               JOIN subjects s ON s.id = q.subject_id
               WHERE s.slug = ?
                 AND q.question_text NOT LIKE '%[Practice Variant%'
                 AND q.question_text NOT LIKE '%[Case %'
                 AND q.question_text NOT LIKE '%(Set %'
               ORDER BY RANDOM()`,
              sec.subjectSlug
            );

        const picked = pickDiverseUniqueQuestions(
          candidates,
          Number(sec.count),
          usedIds,
          usedTexts
        );

        const startIndex = questionIds.length;
        picked.forEach((id) => questionIds.push(id));
        const endIndex = questionIds.length - 1;
        if (endIndex >= startIndex) {
          sectionRanges.push({
            name: sec.name,
            subjectSlug: sec.subjectSlug,
            startIndex,
            endIndex,
            minutes: sec.minutes,
          });
        }
      }

      configMeta.sections = sectionRanges;

      if (codingCount > 0) {
        const easyMed = await db.all<{ id: number }>(
          "SELECT id FROM coding_problems WHERE difficulty IN ('Easy', 'Medium') ORDER BY id ASC"
        );
        const medHard = await db.all<{ id: number }>(
          "SELECT id FROM coding_problems WHERE difficulty IN ('Medium', 'Hard') ORDER BY id ASC"
        );

        const selectedCodingIds: number[] = [];
        if (easyMed.length > 0) {
          selectedCodingIds.push(Number(easyMed[mockSeed % easyMed.length].id));
        }
        if (medHard.length > 0) {
          let p2 = Number(medHard[(mockSeed * 3 + 1) % medHard.length].id);
          if (selectedCodingIds.includes(p2) && medHard.length > 1) {
            p2 = Number(medHard[(mockSeed * 3 + 2) % medHard.length].id);
          }
          selectedCodingIds.push(p2);
        }
        configMeta.codingProblemIds = selectedCodingIds;
        configMeta.codingSection = codingSectionMeta || {
          name: "Part B: Advanced Coding",
          count: selectedCodingIds.length,
          minutes: 90,
        };
      }

      timeLimitSeconds = totalMins * 60;
    } else if (mode === "section_mock") {
      const subj = await db.get<{
        id: number;
        name: string;
        default_questions: number;
        default_minutes: number;
      }>("SELECT * FROM subjects WHERE slug = ?", String(subjectSlug));

      if (!subj) {
        return NextResponse.json({ error: "Subject not found." }, { status: 404 });
      }

      const qCount = Math.min(100, Math.max(5, Number(count || subj.default_questions)));
      const candidates = await db.all<CandidateRow>(
        `SELECT id, topic_id, question_text FROM questions
         WHERE subject_id = ?
           AND question_text NOT LIKE '%[Practice Variant%'
           AND question_text NOT LIKE '%[Case %'
           AND question_text NOT LIKE '%(Set %'
         ORDER BY RANDOM()`,
        subj.id
      );

      questionIds = pickDiverseUniqueQuestions(candidates, qCount, new Set(), new Set());
      title = `${subj.name} — Section Mock`;
      timeLimitSeconds = Math.round(
        (qCount / Number(subj.default_questions)) * Number(subj.default_minutes) * 60
      );
      configMeta.sections = [
        {
          name: subj.name,
          subjectSlug: String(subjectSlug),
          startIndex: 0,
          endIndex: Math.max(0, questionIds.length - 1),
          minutes: Math.round(timeLimitSeconds / 60),
        },
      ];
    } else if (mode === "topic_practice") {
      const qCount = [10, 20, 30, 50, 100].includes(Number(count)) ? Number(count) : 20;

      const conditions: string[] = [
        "q.question_text NOT LIKE '%[Practice Variant%'",
        "q.question_text NOT LIKE '%[Case %'",
        "q.question_text NOT LIKE '%(Set %'",
      ];
      const params: (string | number)[] = [];

      if (subjectSlug && subjectSlug !== "all") {
        conditions.push("s.slug = ?");
        params.push(String(subjectSlug));
      }
      if (topicSlug && topicSlug !== "all") {
        conditions.push("t.slug = ?");
        params.push(String(topicSlug));
      }
      if (difficulty && difficulty !== "Mixed") {
        conditions.push("q.difficulty = ?");
        params.push(String(difficulty));
      }

      const whereClause = `WHERE ${conditions.join(" AND ")}`;

      const rows = await db.all<{ id: number }>(
        `SELECT q.id FROM questions q
         JOIN subjects s ON s.id = q.subject_id
         JOIN topics t ON t.id = q.topic_id
         ${whereClause}
         ORDER BY RANDOM()
         LIMIT ?`,
        ...params,
        qCount
      );

      questionIds = rows.map((r) => Number(r.id));
      title =
        topicSlug && topicSlug !== "all"
          ? `Topic Practice (${difficulty}) — ${topicSlug.replace(/-/g, " ")}`
          : `Practice Set (${difficulty})`;
      timeLimitSeconds = Math.max(600, questionIds.length * 75);
      configMeta.sections = [
        {
          name: title,
          subjectSlug: subjectSlug || "mixed",
          startIndex: 0,
          endIndex: Math.max(0, questionIds.length - 1),
          minutes: Math.round(timeLimitSeconds / 60),
        },
      ];
    } else if (mode === "mistake_mock") {
      const rows = await db.all<{ id: number }>(
        `SELECT question_id as id FROM mistake_book
         WHERE user_id = ? AND is_mastered = 0
         ORDER BY is_difficult DESC, attempt_count DESC, RANDOM()
         LIMIT ?`,
        user.id,
        Math.min(50, Number(count || 25))
      );

      if (rows.length === 0) {
        return NextResponse.json(
          { error: "No unmastered mistakes found in your Mistake Book." },
          { status: 400 }
        );
      }

      questionIds = rows.map((r) => Number(r.id));
      title = "Mistake Book Recovery Mock";
      timeLimitSeconds = Math.max(600, questionIds.length * 75);
      configMeta.sections = [
        {
          name: "Mistake Recovery",
          subjectSlug: "mistakes",
          startIndex: 0,
          endIndex: questionIds.length - 1,
          minutes: Math.round(timeLimitSeconds / 60),
        },
      ];
    } else if (mode === "daily_challenge") {
      const candidates = await db.all<CandidateRow>(
        `SELECT id, topic_id, question_text FROM questions
         WHERE question_text NOT LIKE '%[Practice Variant%'
           AND question_text NOT LIKE '%[Case %'
           AND question_text NOT LIKE '%(Set %'
         ORDER BY RANDOM()`
      );

      questionIds = pickDiverseUniqueQuestions(candidates, 15, new Set(), new Set());
      title = `Daily Practice Challenge (${new Date().toISOString().slice(0, 10)})`;
      timeLimitSeconds = 15 * 75;
      configMeta.sections = [
        {
          name: "Daily Challenge",
          subjectSlug: "mixed",
          startIndex: 0,
          endIndex: Math.max(0, questionIds.length - 1),
          minutes: 19,
        },
      ];
    } else {
      return NextResponse.json({ error: "Invalid test mode." }, { status: 400 });
    }

    if (questionIds.length === 0) {
      return NextResponse.json(
        { error: "No matching questions found for the selected filters." },
        { status: 404 }
      );
    }

    const res = await db.run(
      `INSERT INTO test_attempts (
         user_id, mock_test_id, title, mode, status,
         total_questions, time_limit_seconds, config_json, question_ids_json
       ) VALUES (?, ?, ?, ?, 'in_progress', ?, ?, ?, ?)`,
      user.id,
      mockTestId ? Number(mockTestId) : null,
      title,
      String(mode),
      questionIds.length,
      timeLimitSeconds,
      JSON.stringify(configMeta),
      JSON.stringify(questionIds)
    );

    return NextResponse.json(
      { attemptId: Number(res.lastInsertRowid), totalQuestions: questionIds.length },
      { status: 201 }
    );
  } catch (error) {
    console.error("Start exam error:", error);
    return NextResponse.json(
      { error: "Failed to start examination." },
      { status: 500 }
    );
  }
}
