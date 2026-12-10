import bcrypt from "bcryptjs";
import { DatabaseSync } from "node:sqlite";
import { SYLLABUS } from "./syllabus";
import { generateNumericalAndAdvQuantQuestions } from "./generators/numerical";
import { generateVerbalQuestions } from "./generators/verbal";
import { generateReasoningQuestions } from "./generators/reasoning";
import { generateProgrammingQuestions } from "./generators/programming";
import { CODING_PROBLEMS } from "./generators/coding-problems";
import { buildOptions, GeneratedQuestion } from "./generators/types";

let seedPromise: Promise<void> | null = null;

export function ensureSeeded(db: DatabaseSync): void {
  const row = db.prepare("SELECT COUNT(*) as cnt FROM subjects").get() as {
    cnt: number;
  };
  if (row.cnt === 0) {
    if (!seedPromise) {
      seedPromise = Promise.resolve(runSeed(db));
    }
    return;
  }

  // Ensure all Coding Problems exist even on existing DBs
  const codingCount = db.prepare("SELECT COUNT(*) as cnt FROM coding_problems").get() as {
    cnt: number;
  };
  if (codingCount.cnt < CODING_PROBLEMS.length) {
    const insertCoding = db.prepare(`
      INSERT OR IGNORE INTO coding_problems (
        slug, title, difficulty, topic, description,
        input_format, output_format, constraints,
        sample_input, sample_output, hidden_tests_json,
        starter_python, starter_java, starter_cpp, solution_explanation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const cp of CODING_PROBLEMS) {
      insertCoding.run(
        cp.slug, cp.title, cp.difficulty, cp.topic, cp.description,
        cp.input_format, cp.output_format, cp.constraints,
        cp.sample_input, cp.sample_output, JSON.stringify(cp.hidden_tests),
        cp.starter_python, cp.starter_java, cp.starter_cpp, cp.solution_explanation
      );
    }
  }

  // Upgrade legacy duplicate-tagged questions to the 100% unique question bank
  const dupCount = db
    .prepare(
      `SELECT COUNT(*) as cnt FROM questions
       WHERE question_text LIKE '%[Practice Variant%'
          OR question_text LIKE '%[Case %'
          OR question_text LIKE '%(Set %'`
    )
    .get() as { cnt: number };
  if (dupCount.cnt > 0) {
    syncUniqueQuestionBank(db);
  }

  // Ensure all 100 High-Probability Full Mock Tests exist & use the Exact TCS NQT Pattern
  const exactMockCheck = db
    .prepare(
      "SELECT COUNT(*) as cnt FROM mock_tests WHERE pattern_type = 'high_prob_100' AND total_questions = 82"
    )
    .get() as { cnt: number };
  if (exactMockCheck.cnt < 100) {
    seedHundredHighProbabilityMocks(db);
  }
}

function syncUniqueQuestionBank(db: DatabaseSync): void {
  db.exec("BEGIN TRANSACTION;");
  try {
    // Remove unreferenced legacy duplicate-variant questions
    db.prepare(
      `DELETE FROM questions
       WHERE (question_text LIKE '%[Practice Variant%'
           OR question_text LIKE '%[Case %'
           OR question_text LIKE '%(Set %')
         AND id NOT IN (SELECT DISTINCT question_id FROM user_answers)
         AND id NOT IN (SELECT DISTINCT question_id FROM mistake_book)`
    ).run();

    const subjects = db
      .prepare("SELECT id, slug FROM subjects")
      .all() as Array<{ id: number; slug: string }>;
    const topics = db
      .prepare("SELECT id, slug FROM topics")
      .all() as Array<{ id: number; slug: string }>;
    const subjectIdBySlug = new Map(subjects.map((s) => [s.slug, s.id]));
    const topicIdBySlug = new Map(topics.map((t) => [t.slug, t.id]));

    const existingTexts = new Set(
      (
        db.prepare("SELECT question_text FROM questions").all() as Array<{
          question_text: string;
        }>
      ).map((r) => r.question_text)
    );

    const allGenerated: GeneratedQuestion[] = [
      ...generateNumericalAndAdvQuantQuestions(),
      ...generateVerbalQuestions(),
      ...generateReasoningQuestions(),
      ...generateProgrammingQuestions(),
      ...generateTopUpQuestions(),
    ];

    const insertQuestion = db.prepare(`
      INSERT INTO questions (
        subject_id, topic_id, question_text,
        option_a, option_b, option_c, option_d,
        correct_option, difficulty, source_type, explanation, shortcut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const q of allGenerated) {
      if (existingTexts.has(q.question_text)) continue;
      existingTexts.add(q.question_text);
      const subjectId = subjectIdBySlug.get(q.subjectSlug);
      const topicId = topicIdBySlug.get(q.topicSlug);
      if (!subjectId || !topicId) continue;

      insertQuestion.run(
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
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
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

function seedHundredHighProbabilityMocks(db: DatabaseSync): void {
  const existingByTitle = new Map<string, number>();
  (
    db.prepare("SELECT id, title FROM mock_tests").all() as Array<{ id: number; title: string }>
  ).forEach((r) => existingByTitle.set(r.title, r.id));

  const insertMock = db.prepare(`
    INSERT INTO mock_tests (title, description, pattern_type, config_json, total_questions, total_minutes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const updateMock = db.prepare(`
    UPDATE mock_tests
    SET description = ?, config_json = ?, total_questions = ?, total_minutes = ?
    WHERE id = ?
  `);

  db.exec("BEGIN TRANSACTION;");
  try {
    for (let i = 1; i <= 100; i++) {
      const num = String(i).padStart(2, "0");
      const title = `TCS NQT High-Probability Full Mock #${num}`;
      const theme = MOCK_THEMES[(i - 1) % MOCK_THEMES.length];
      const strict = true; // Exact TCS NQT rule: no backtracking once answered
      const description = `${theme} • Exact TCS NQT Pattern: 20 Numerical + 25 Verbal + 20 Reasoning + 15 Adv Quant & Logic + 2 Live Coding Problems (191 min).`;
      const configJson = JSON.stringify({
        mockNumber: i,
        highProbability: true,
        exactTcsPattern: true,
        strictNoBacktrack: strict,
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
        updateMock.run(description, configJson, 82, 191, existingId);
      } else {
        insertMock.run(title, description, "high_prob_100", configJson, 82, 191);
      }
    }
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

function generateTopUpQuestions(): GeneratedQuestion[] {
  const extra: GeneratedQuestion[] = [];
  let idx = 5000;

  // Add 150 unique quantitative & logical drills across topics to exceed 1,100+ questions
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

function runSeed(db: DatabaseSync): void {
  db.exec("BEGIN TRANSACTION;");
  try {
    // 1. Seed Subjects and Topics
    const insertSubject = db.prepare(`
      INSERT INTO subjects (slug, name, short_name, description, default_questions, default_minutes, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertTopic = db.prepare(`
      INSERT INTO topics (subject_id, slug, name, priority)
      VALUES (?, ?, ?, ?)
    `);

    const subjectIdBySlug = new Map<string, number>();
    const topicIdBySlug = new Map<string, number>();

    SYLLABUS.forEach((subj, orderIndex) => {
      const res = insertSubject.run(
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

      subj.topics.forEach((t) => {
        const tRes = insertTopic.run(subjectId, t.slug, t.name, t.priority);
        topicIdBySlug.set(t.slug, Number(tRes.lastInsertRowid));
      });
    });

    // 2. Seed 1,000+ Unique Questions
    const allGenerated: GeneratedQuestion[] = [
      ...generateNumericalAndAdvQuantQuestions(),
      ...generateVerbalQuestions(),
      ...generateReasoningQuestions(),
      ...generateProgrammingQuestions(),
      ...generateTopUpQuestions(),
    ];

    const seenTexts = new Set<string>();
    const insertQuestion = db.prepare(`
      INSERT INTO questions (
        subject_id, topic_id, question_text,
        option_a, option_b, option_c, option_d,
        correct_option, difficulty, source_type, explanation, shortcut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const q of allGenerated) {
      if (seenTexts.has(q.question_text)) continue;
      seenTexts.add(q.question_text);

      const subjectId = subjectIdBySlug.get(q.subjectSlug);
      const topicId = topicIdBySlug.get(q.topicSlug);
      if (!subjectId || !topicId) continue;

      insertQuestion.run(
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

    // 3. Seed Coding Problems
    const insertCoding = db.prepare(`
      INSERT INTO coding_problems (
        slug, title, difficulty, topic, description,
        input_format, output_format, constraints,
        sample_input, sample_output, hidden_tests_json,
        starter_python, starter_java, starter_cpp, solution_explanation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const cp of CODING_PROBLEMS) {
      insertCoding.run(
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

    // 4. Seed Default Mock Test Configurations
    const insertMock = db.prepare(`
      INSERT INTO mock_tests (title, description, pattern_type, config_json, total_questions, total_minutes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertMock.run(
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

    insertMock.run(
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

    // 5. Seed Default Admin & Demo Student Accounts
    const adminHash = bcrypt.hashSync("Admin@123", 10);
    const studentHash = bcrypt.hashSync("Student@123", 10);
    const today = new Date().toISOString().slice(0, 10);

    db.prepare(`
      INSERT INTO users (name, email, password_hash, role, target_role, streak_days, last_active_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run("TCS NQT Admin", "admin@tcsnqtpro.com", adminHash, "admin", "Prime", 1, today);

    db.prepare(`
      INSERT INTO users (name, email, password_hash, role, target_role, streak_days, last_active_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run("Demo Candidate", "student@tcsnqtpro.com", studentHash, "student", "Digital", 1, today);

    db.exec("COMMIT;");
    seedHundredHighProbabilityMocks(db);
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}
