import { Pool, PoolClient } from "pg";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { ensureSeeded } from "./seed";

export interface RunResult {
  lastInsertRowid: number;
  changes: number;
}

export interface DbClient {
  isPostgres: boolean;
  get<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T | undefined>;
  all<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T[]>;
  run(sql: string, ...params: unknown[]): Promise<RunResult>;
  exec(sql: string): Promise<void>;
  transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T>;
}

const DATA_DIR =
  process.env.VERCEL === "1"
    ? path.join("/tmp", "tcs-nqt-pro-data")
    : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "tcs-nqt-pro.db");

let pgPool: Pool | null = null;
let sqliteDb: DatabaseSync | null = null;
let initPromise: Promise<DbClient> | null = null;

function convertSqlForPg(sql: string): string {
  let paramIndex = 1;
  let out = "";
  let inSingleQuote = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      inSingleQuote = !inSingleQuote;
      out += ch;
    } else if (ch === "?" && !inSingleQuote) {
      out += `$${paramIndex++}`;
    } else {
      out += ch;
    }
  }
  return out
    .replace(/datetime\('now'\)/gi, "NOW()")
    .replace(/CAST\(([^)]+)\s+AS\s+FLOAT\)/gi, "CAST($1 AS DOUBLE PRECISION)");
}

function makePgClient(executor: Pool | PoolClient, inTx = false): DbClient {
  const client: DbClient = {
    isPostgres: true,
    async get<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T | undefined> {
      const res = await executor.query(convertSqlForPg(sql), params);
      return (res.rows[0] as T | undefined) ?? undefined;
    },
    async all<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T[]> {
      const res = await executor.query(convertSqlForPg(sql), params);
      return res.rows as T[];
    },
    async run(sql: string, ...params: unknown[]): Promise<RunResult> {
      let pgSql = convertSqlForPg(sql).trim();
      const isInsert = /^\s*INSERT\s+INTO/i.test(pgSql);
      if (isInsert && !/\bRETURNING\b/i.test(pgSql)) {
        pgSql = `${pgSql} RETURNING id`;
      }
      const res = await executor.query(pgSql, params);
      return {
        lastInsertRowid: Number((res.rows[0] as { id?: number } | undefined)?.id || 0),
        changes: res.rowCount ?? 0,
      };
    },
    async exec(sql: string): Promise<void> {
      await executor.query(sql);
    },
    async transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
      if (inTx) {
        return fn(client);
      }
      const poolClient = await (executor as Pool).connect();
      try {
        await poolClient.query("BEGIN");
        const txClient = makePgClient(poolClient, true);
        const result = await fn(txClient);
        await poolClient.query("COMMIT");
        return result;
      } catch (err) {
        await poolClient.query("ROLLBACK");
        throw err;
      } finally {
        poolClient.release();
      }
    },
  };
  return client;
}

function makeSqliteClient(db: DatabaseSync): DbClient {
  const client: DbClient = {
    isPostgres: false,
    async get<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T | undefined> {
      return db.prepare(sql).get(...params) as T | undefined;
    },
    async all<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T[]> {
      return db.prepare(sql).all(...params) as T[];
    },
    async run(sql: string, ...params: unknown[]): Promise<RunResult> {
      const res = db.prepare(sql).run(...params);
      return {
        lastInsertRowid: Number(res.lastInsertRowid || 0),
        changes: Number(res.changes || 0),
      };
    },
    async exec(sql: string): Promise<void> {
      db.exec(sql);
    },
    async transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
      db.exec("BEGIN TRANSACTION;");
      try {
        const res = await fn(client);
        db.exec("COMMIT;");
        return res;
      } catch (err) {
        db.exec("ROLLBACK;");
        throw err;
      }
    },
  };
  return client;
}

async function initPgSchema(client: DbClient): Promise<void> {
  await client.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      target_role TEXT NOT NULL DEFAULT 'Digital' CHECK (target_role IN ('Ninja', 'Digital', 'Prime')),
      streak_days INTEGER NOT NULL DEFAULT 1,
      last_active_date TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT NOT NULL,
      default_questions INTEGER NOT NULL DEFAULT 20,
      default_minutes INTEGER NOT NULL DEFAULT 25,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS topics (
      id SERIAL PRIMARY KEY,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low'))
    );

    CREATE TABLE IF NOT EXISTS questions (
      id SERIAL PRIMARY KEY,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
      difficulty TEXT NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      source_type TEXT NOT NULL DEFAULT 'Original TCS NQT-Style' CHECK (
        source_type IN (
          'Original TCS NQT-Style',
          'Public Previous-Year Pattern',
          'Verified Official Sample'
        )
      ),
      explanation TEXT NOT NULL,
      shortcut TEXT NOT NULL DEFAULT '',
      times_attempted INTEGER NOT NULL DEFAULT 0,
      times_correct INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id);
    CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
    CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

    CREATE TABLE IF NOT EXISTS mock_tests (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      pattern_type TEXT NOT NULL DEFAULT 'pro_100',
      config_json TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      total_minutes INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS test_attempts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mock_test_id INTEGER REFERENCES mock_tests(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'full_mock',
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
      total_questions INTEGER NOT NULL,
      attempted_count INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      score_percentage DOUBLE PRECISION NOT NULL DEFAULT 0,
      time_limit_seconds INTEGER NOT NULL,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      config_json TEXT NOT NULL DEFAULT '{}',
      question_ids_json TEXT NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      section_breakdown_json TEXT NOT NULL DEFAULT '[]',
      topic_breakdown_json TEXT NOT NULL DEFAULT '[]',
      difficulty_breakdown_json TEXT NOT NULL DEFAULT '[]',
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ
    );

    CREATE INDEX IF NOT EXISTS idx_attempts_user ON test_attempts(user_id);

    CREATE TABLE IF NOT EXISTS user_answers (
      id SERIAL PRIMARY KEY,
      attempt_id INTEGER NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      selected_option TEXT,
      is_correct INTEGER NOT NULL DEFAULT 0,
      marked_for_review INTEGER NOT NULL DEFAULT 0,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_user_answers_attempt ON user_answers(attempt_id);
    CREATE INDEX IF NOT EXISTS idx_user_answers_user ON user_answers(user_id);

    CREATE TABLE IF NOT EXISTS mistake_book (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      selected_option TEXT,
      attempt_count INTEGER NOT NULL DEFAULT 1,
      is_difficult INTEGER NOT NULL DEFAULT 0,
      is_mastered INTEGER NOT NULL DEFAULT 0,
      personal_note TEXT NOT NULL DEFAULT '',
      last_attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_mistake_user ON mistake_book(user_id);

    CREATE TABLE IF NOT EXISTS saved_questions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS coding_problems (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      topic TEXT NOT NULL,
      description TEXT NOT NULL,
      input_format TEXT NOT NULL,
      output_format TEXT NOT NULL,
      constraints TEXT NOT NULL,
      sample_input TEXT NOT NULL,
      sample_output TEXT NOT NULL,
      hidden_tests_json TEXT NOT NULL,
      starter_python TEXT NOT NULL,
      starter_java TEXT NOT NULL,
      starter_cpp TEXT NOT NULL,
      solution_explanation TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS coding_submissions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      problem_id INTEGER NOT NULL REFERENCES coding_problems(id) ON DELETE CASCADE,
      language TEXT NOT NULL,
      code TEXT NOT NULL,
      passed_tests INTEGER NOT NULL DEFAULT 0,
      total_tests INTEGER NOT NULL DEFAULT 0,
      pass_percentage DOUBLE PRECISION NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      execution_time_ms INTEGER NOT NULL DEFAULT 0,
      stdout TEXT NOT NULL DEFAULT '',
      stderr TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_coding_sub_user ON coding_submissions(user_id);

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function initSqliteSchema(client: DbClient): Promise<void> {
  await client.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      target_role TEXT NOT NULL DEFAULT 'Digital' CHECK (target_role IN ('Ninja', 'Digital', 'Prime')),
      streak_days INTEGER NOT NULL DEFAULT 1,
      last_active_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT NOT NULL,
      default_questions INTEGER NOT NULL DEFAULT 20,
      default_minutes INTEGER NOT NULL DEFAULT 25,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low'))
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
      difficulty TEXT NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      source_type TEXT NOT NULL DEFAULT 'Original TCS NQT-Style' CHECK (
        source_type IN (
          'Original TCS NQT-Style',
          'Public Previous-Year Pattern',
          'Verified Official Sample'
        )
      ),
      explanation TEXT NOT NULL,
      shortcut TEXT NOT NULL DEFAULT '',
      times_attempted INTEGER NOT NULL DEFAULT 0,
      times_correct INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id);
    CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
    CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

    CREATE TABLE IF NOT EXISTS mock_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      pattern_type TEXT NOT NULL DEFAULT 'pro_100',
      config_json TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      total_minutes INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS test_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mock_test_id INTEGER REFERENCES mock_tests(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'full_mock',
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
      total_questions INTEGER NOT NULL,
      attempted_count INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      score_percentage REAL NOT NULL DEFAULT 0,
      time_limit_seconds INTEGER NOT NULL,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      config_json TEXT NOT NULL DEFAULT '{}',
      question_ids_json TEXT NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      section_breakdown_json TEXT NOT NULL DEFAULT '[]',
      topic_breakdown_json TEXT NOT NULL DEFAULT '[]',
      difficulty_breakdown_json TEXT NOT NULL DEFAULT '[]',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_attempts_user ON test_attempts(user_id);

    CREATE TABLE IF NOT EXISTS user_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      selected_option TEXT,
      is_correct INTEGER NOT NULL DEFAULT 0,
      marked_for_review INTEGER NOT NULL DEFAULT 0,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_user_answers_attempt ON user_answers(attempt_id);
    CREATE INDEX IF NOT EXISTS idx_user_answers_user ON user_answers(user_id);

    CREATE TABLE IF NOT EXISTS mistake_book (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      selected_option TEXT,
      attempt_count INTEGER NOT NULL DEFAULT 1,
      is_difficult INTEGER NOT NULL DEFAULT 0,
      is_mastered INTEGER NOT NULL DEFAULT 0,
      personal_note TEXT NOT NULL DEFAULT '',
      last_attempted_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, question_id)
    );

    CREATE INDEX IF NOT EXISTS idx_mistake_user ON mistake_book(user_id);

    CREATE TABLE IF NOT EXISTS saved_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS coding_problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      topic TEXT NOT NULL,
      description TEXT NOT NULL,
      input_format TEXT NOT NULL,
      output_format TEXT NOT NULL,
      constraints TEXT NOT NULL,
      sample_input TEXT NOT NULL,
      sample_output TEXT NOT NULL,
      hidden_tests_json TEXT NOT NULL,
      starter_python TEXT NOT NULL,
      starter_java TEXT NOT NULL,
      starter_cpp TEXT NOT NULL,
      solution_explanation TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coding_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      problem_id INTEGER NOT NULL REFERENCES coding_problems(id) ON DELETE CASCADE,
      language TEXT NOT NULL,
      code TEXT NOT NULL,
      passed_tests INTEGER NOT NULL DEFAULT 0,
      total_tests INTEGER NOT NULL DEFAULT 0,
      pass_percentage REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      execution_time_ms INTEGER NOT NULL DEFAULT 0,
      stdout TEXT NOT NULL DEFAULT '',
      stderr TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_coding_sub_user ON coding_submissions(user_id);

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export async function getDb(): Promise<DbClient> {
  if (!initPromise) {
    initPromise = (async () => {
      if (process.env.DATABASE_URL) {
        pgPool = new Pool({
          connectionString: process.env.DATABASE_URL,
          ssl: { rejectUnauthorized: false },
          max: 10,
        });
        const client = makePgClient(pgPool);
        await initPgSchema(client);
        await ensureSeeded(client);
        return client;
      } else {
        if (!fs.existsSync(DATA_DIR)) {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        sqliteDb = new DatabaseSync(DB_PATH);
        sqliteDb.exec("PRAGMA journal_mode = WAL;");
        sqliteDb.exec("PRAGMA foreign_keys = ON;");
        const client = makeSqliteClient(sqliteDb);
        await initSqliteSchema(client);
        await ensureSeeded(client);
        return client;
      }
    })();
  }
  return initPromise;
}
