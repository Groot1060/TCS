import bcrypt from "bcryptjs";
import type { DbClient } from "./db";
import { SYLLABUS } from "./syllabus";
import { generateNumericalAndAdvQuantQuestions } from "./generators/numerical";
import { generateVerbalQuestions } from "./generators/verbal";
import { generateReasoningQuestions } from "./generators/reasoning";
import { generateProgrammingQuestions } from "./generators/programming";
import { CODING_PROBLEMS } from "./generators/coding-problems";
import { buildOptions, GeneratedQuestion } from "./generators/types";

export async function ensureSeeded(db: DbClient): Promise<void> {
  const row = await db.get<{ cnt: number | string }>(
    "SELECT COUNT(*) as cnt FROM subjects"
  );
  if (Number(row?.cnt || 0) === 0) {
    await runSeed(db);
    return;
  }

  // Ensure all Coding Problems exist even on existing DBs
  const codingCount = await db.get<{ cnt: number | string }>(
    "SELECT COUNT(*) as cnt FROM coding_problems"
  );
  if (Number(codingCount?.cnt || 0) < CODING_PROBLEMS.length) {
    for (const cp of CODING_PROBLEMS) {
      await db.run(
        `INSERT INTO coding_problems (
          slug, title, difficulty, topic, description,
          input_format, output_format, constraints,
          sample_input, sample_output, hidden_tests_json,
          starter_python, starter_java, starter_cpp, solution_explanation
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (slug) DO NOTHING`,
        cp.slug,
        cp.title,
        cp.difficulty,
        cp.topic,
        cp.description,
        cp.input_format,
        cp.output_format,
        cp.constraints,
        cp.sample_input,
        cp.sample_output,
        JSON.stringify(cp.hidden_tests),
        cp.starter_python,
        cp.starter_java,
        cp.starter_cpp,
        cp.solution_explanation
      );
    }
  }

  // Upgrade legacy duplicate-tagged questions to the 100% unique question bank
  const dupCount = await db.get<{ cnt: number | string }>(
    `SELECT COUNT(*) as cnt FROM questions
     WHERE question_text LIKE '%[Practice Variant%'
        OR question_text LIKE '%[Case %'
        OR question_text LIKE '%(Set %'`
  );
  if (Number(dupCount?.cnt || 0) > 0) {
    await syncUniqueQuestionBank(db);
  }

  // Ensure all 100 High-Probability Full Mock Tests exist & use the Exact TCS NQT Pattern
  const exactMockCheck = await db.get<{ cnt: number | string }>(
    "SELECT COUNT(*) as cnt FROM mock_tests WHERE pattern_type = 'high_prob_100' AND total_questions = 82"
  );
  if (Number(exactMockCheck?.cnt || 0) < 100) {
    await seedHundredHighProbabilityMocks(db);
  }
}

async function syncUniqueQuestionBank(db: DbClient): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.run(
      `DELETE FROM questions
       WHERE (question_text LIKE '%[Practice Variant%'
           OR question_text LIKE '%[Case %'
           OR question_text LIKE '%(Set %')
         AND id NOT IN (SELECT DISTINCT question_id FROM user_answers)
         AND id NOT IN (SELECT DISTINCT question_id FROM mistake_book)`
    );

    const subjects = await tx.all<{ id: number; slug: string }>(
      "SELECT id, slug FROM subjects"
    );
    const topics = await tx.all<{ id: number; slug: string }>(
      "SELECT id, slug FROM topics"
    );
    const subjectIdBySlug = new Map(subjects.map((s) => [s.slug, Number(s.id)]));
    const topicIdBySlug = new Map(topics.map((t) => [t.slug, Number(t.id)]));

    const existingTexts = new Set(
      (await tx.all<{ question_text: string }>("SELECT question_text FROM questions")).map(
        (r) => r.question_text
      )
    );

    const allGenerated: GeneratedQuestion[] = [
      ...generateNumericalAndAdvQuantQuestions(),
      ...generateVerbalQuestions(),
      ...generateReasoningQuestions(),
      ...generateProgrammingQuestions(),
      ...generateTopUpQuestions(),
    ];

    for (const q of allGenerated) {
      if (existingTexts.has(q.question_text)) continue;
      existingTexts.add(q.question_text);
      const subjectId = subjectIdBySlug.get(q.subjectSlug);
      const topicId = topicIdBySlug.get(q.topicSlug);
      if (!subjectId || !topicId) continue;

      await tx.run(
        `INSERT INTO questions (
          subject_id, topic_id, question_text,
          option_a, option_b, option_c, option_d,
          correct_option, difficulty, source_type, explanation, shortcut
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        subjectId,
        topicId,
        q.question_text,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.correct_option,
        q.difficulty,
        q.source_type,
        q.explanation,
        q.shortcut
      );
    }
  });
}

const MOCK_THEMES = [
  "Foundation + Digital High-Probability Mix",
  "Ninja Cutoff Speed Booster",
  "Prime & Digital Advanced Quant Focus",
  "High-Frequency Arithmetic & Grammar",
  "Coding Logic, Arrays & Complexity",
  "Reasoning Patterns, Series & Syllogisms",
  "Percentage Family & Data Interpretation",
  "P&C, Probability & Number Theory",
  "Tenses, SVA & Sentence Completion",
  "Full-Spectrum 2026 Exam Simulation",
];

async function seedHundredHighProbabilityMocks(db: DbClient): Promise<void> {
  const existingByTitle = new Map<string, number>();
  const rows = await db.all<{ id: number; title: string }>("SELECT id, title FROM mock_tests");
  rows.forEach((r) => existingByTitle.set(r.title, Number(r.id)));

  await db.transaction(async (tx) => {
    for (let i = 1; i <= 100; i++) {
      const num = String(i).padStart(2, "0");
      const title = `TCS NQT High-Probability Full Mock #${num}`;
      const theme = MOCK_THEMES[(i - 1) % MOCK_THEMES.length];
      const description = `${theme} • Exact TCS NQT Pattern: 20 Numerical + 25 Verbal + 20 Reasoning + 15 Adv Quant & Logic + 2 Live Coding Problems (191 min).`;
      const configJson = JSON.stringify({
        mockNumber: i,
        highProbability: true,
        exactTcsPattern: true,
        strictNoBacktrack: true,
        sectionTimed: true,
        codingCount: 2,
        sections: [
          { subjectSlug: "numerical-ability", name: "Part A: Numerical Ability", count: 20, minutes: 25 },
          { subjectSlug: "verbal-ability", name: "Part A: Verbal Ability", count: 25, minutes: 26 },
          { subjectSlug: "reasoning-ability", name: "Part A: Reasoning Ability", count: 20, minutes: 25 },
          { subjectSlug: "advanced-quant-logical", name: "Part B: Advanced Quant & Reasoning", count: 15, minutes: 25 },
        ],
        codingSection: { name: "Part B: Advanced Coding", count: 2, minutes: 90 },
      });

      const existingId = existingByTitle.get(title);
      if (existingId) {
        await tx.run(
          `UPDATE mock_tests SET description = ?, config_json = ?, total_questions = ?, total_minutes = ? WHERE id = ?`,
          description,
          configJson,
          82,
          191,
          existingId
        );
      } else {
        await tx.run(
          `INSERT INTO mock_tests (title, description, pattern_type, config_json, total_questions, total_minutes) VALUES (?, ?, ?, ?, ?, ?)`,
          title,
          description,
          "high_prob_100",
          configJson,
          82,
          191
        );
      }
    }
  });
}

function generateTopUpQuestions(): GeneratedQuestion[] {
  const extra: GeneratedQuestion[] = [];
  let idx = 5000;

  for (let i = 1; i <= 50; i++) {
    const p = 1000 + i * 250;
    const r = 5 + (i % 10);
    const ans = Math.round((p * r) / 100);
    const opts = buildOptions(`₹${ans}`, [`₹${ans + 50}`, `₹${ans - 25}`, `₹${ans + 100}`], idx++);
    extra.push({
      subjectSlug: "numerical-ability",
      topicSlug: "percentages",
      question_text: `What is ${r}% of ₹${p}?`,
      ...opts,
      difficulty: i <= 25 ? "Easy" : "Medium",
      source_type: "Original TCS NQT-Style",
      explanation: `${r}% of ${p} = (${r} × ${p}) / 100 = ₹${ans}.`,
      shortcut: `Calculate 10% (${p / 10}) or 1% (${p / 100}) and multiply by ${r}.`,
    });
  }

  for (let i = 1; i <= 50; i++) {
    const base = 10 + i * 3;
    const diff = 3 + (i % 7);
    const term5 = base + 4 * diff;
    const term6 = base + 5 * diff;
    const opts = buildOptions(`${term6}`, [`${term6 + 2}`, `${term6 - 3}`, `${term6 + diff}`], idx++);
    extra.push({
      subjectSlug: "reasoning-ability",
      topicSlug: "number-series",
      question_text: `Complete the arithmetic sequence: ${base}, ${base + diff}, ${base + 2 * diff}, ${base + 3 * diff}, ${term5}, ?`,
      ...opts,
      difficulty: "Easy",
      source_type: "Original TCS NQT-Style",
      explanation: `Constant difference of +${diff}. Next term = ${term5} + ${diff} = ${term6}.`,
      shortcut: `Add common difference ${diff}.`,
    });
  }

  for (let i = 1; i <= 50; i++) {
    const n = 2 + (i % 8);
    const m = 3 + (i % 7);
    const ans = n * m;
    const opts = buildOptions(
      `O(n * m) = ${ans} ops`,
      [`O(n + m) = ${n + m} ops`, `O(n²) = ${n * n} ops`, `O(1)`],
      idx++
    );
    extra.push({
      subjectSlug: "programming-and-coding",
      topicSlug: "time-complexity",
      question_text: `A nested loop runs an outer loop ${n} times and an inner loop ${m} times (Case #${i}). How many times does the inner body execute?`,
      ...opts,
      difficulty: i <= 25 ? "Easy" : "Medium",
      source_type: "Original TCS NQT-Style",
      explanation: `For each of the ${n} outer iterations, the inner loop runs ${m} times, totaling ${n} × ${m} = ${ans} executions.`,
      shortcut: `Multiply independent loop bounds.`,
    });
  }

  return extra;
}

async function runSeed(db: DbClient): Promise<void> {
  await db.transaction(async (tx) => {
    const subjectIdBySlug = new Map<string, number>();
    const topicIdBySlug = new Map<string, number>();

    for (let orderIndex = 0; orderIndex < SYLLABUS.length; orderIndex++) {
      const subj = SYLLABUS[orderIndex];
      const res = await tx.run(
        `INSERT INTO subjects (slug, name, short_name, description, default_questions, default_minutes, order_index)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        subj.slug,
        subj.name,
        subj.shortName,
        subj.description,
        subj.defaultQuestions,
        subj.defaultMinutes,
        orderIndex + 1
      );
      const subjectId = Number(res.lastInsertRowid);
      subjectIdBySlug.set(subj.slug, subjectId);

      for (const t of subj.topics) {
        const tRes = await tx.run(
          `INSERT INTO topics (subject_id, slug, name, priority) VALUES (?, ?, ?, ?)`,
          subjectId,
          t.slug,
          t.name,
          t.priority
        );
        topicIdBySlug.set(t.slug, Number(tRes.lastInsertRowid));
      }
    }

    const allGenerated: GeneratedQuestion[] = [
      ...generateNumericalAndAdvQuantQuestions(),
      ...generateVerbalQuestions(),
      ...generateReasoningQuestions(),
      ...generateProgrammingQuestions(),
      ...generateTopUpQuestions(),
    ];

    const seenTexts = new Set<string>();
    for (const q of allGenerated) {
      if (seenTexts.has(q.question_text)) continue;
      seenTexts.add(q.question_text);
      const subjectId = subjectIdBySlug.get(q.subjectSlug);
      const topicId = topicIdBySlug.get(q.topicSlug);
      if (!subjectId || !topicId) continue;

      await tx.run(
        `INSERT INTO questions (
          subject_id, topic_id, question_text,
          option_a, option_b, option_c, option_d,
          correct_option, difficulty, source_type, explanation, shortcut
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        subjectId,
        topicId,
        q.question_text,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.correct_option,
        q.difficulty,
        q.source_type,
        q.explanation,
        q.shortcut
      );
    }

    for (const cp of CODING_PROBLEMS) {
      await tx.run(
        `INSERT INTO coding_problems (
          slug, title, difficulty, topic, description,
          input_format, output_format, constraints,
          sample_input, sample_output, hidden_tests_json,
          starter_python, starter_java, starter_cpp, solution_explanation
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        cp.slug,
        cp.title,
        cp.difficulty,
        cp.topic,
        cp.description,
        cp.input_format,
        cp.output_format,
        cp.constraints,
        cp.sample_input,
        cp.sample_output,
        JSON.stringify(cp.hidden_tests),
        cp.starter_python,
        cp.starter_java,
        cp.starter_cpp,
        cp.solution_explanation
      );
    }

    await tx.run(
      `INSERT INTO mock_tests (title, description, pattern_type, config_json, total_questions, total_minutes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      "TCS NQT PRO — 100-Question Full Mock Simulator",
      "Default 5-section configurable practice paper (20 Numerical, 20 Verbal, 20 Reasoning, 20 Advanced Quant & Logic, 20 Programming & Coding).",
      "pro_100",
      JSON.stringify({
        strictNoBacktrack: false,
        sectionTimed: true,
        sections: [
          { subjectSlug: "numerical-ability", name: "Numerical Ability", count: 20, minutes: 25 },
          { subjectSlug: "verbal-ability", name: "Verbal Ability", count: 20, minutes: 26 },
          { subjectSlug: "reasoning-ability", name: "Reasoning Ability", count: 20, minutes: 25 },
          { subjectSlug: "advanced-quant-logical", name: "Advanced Quant & Logical", count: 20, minutes: 25 },
          { subjectSlug: "programming-and-coding", name: "Programming & Coding", count: 20, minutes: 30 },
        ],
      }),
      100,
      131
    );

    await tx.run(
      `INSERT INTO mock_tests (title, description, pattern_type, config_json, total_questions, total_minutes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      "TCS NQT 2026 Official-Style Pattern (Foundation + Advanced)",
      "Simulates the 2026 cycle structure: 20 Numerical (25m), 25 Verbal (26m), 20 Reasoning (25m), and 16 Advanced Quant & Reasoning (25m).",
      "official_2026",
      JSON.stringify({
        strictNoBacktrack: true,
        sectionTimed: true,
        sections: [
          { subjectSlug: "numerical-ability", name: "Part A: Numerical Ability", count: 20, minutes: 25 },
          { subjectSlug: "verbal-ability", name: "Part A: Verbal Ability", count: 25, minutes: 26 },
          { subjectSlug: "reasoning-ability", name: "Part A: Reasoning Ability", count: 20, minutes: 25 },
          { subjectSlug: "advanced-quant-logical", name: "Part B: Advanced Quant & Reasoning", count: 16, minutes: 25 },
        ],
      }),
      81,
      101
    );

    const adminHash = bcrypt.hashSync("Admin@123", 10);
    const studentHash = bcrypt.hashSync("Student@123", 10);
    const today = new Date().toISOString().slice(0, 10);

    await tx.run(
      `INSERT INTO users (name, email, password_hash, role, target_role, streak_days, last_active_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      "TCS NQT Admin",
      "admin@tcsnqtpro.com",
      adminHash,
      "admin",
      "Prime",
      1,
      today
    );

    await tx.run(
      `INSERT INTO users (name, email, password_hash, role, target_role, streak_days, last_active_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      "Demo Candidate",
      "student@tcsnqtpro.com",
      studentHash,
      "student",
      "Digital",
      1,
      today
    );
  });

  await seedHundredHighProbabilityMocks(db);
}
