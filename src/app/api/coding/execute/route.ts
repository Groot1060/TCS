import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

interface SandboxResult {
  stdout: string;
  stderr: string;
  executionTimeMs: number;
}

const JUDGE0_LANG_IDS: Record<string, number> = {
  python: 71,
  java: 62,
  cpp: 54,
};

async function runInSandbox(
  language: string,
  code: string,
  stdin: string
): Promise<SandboxResult> {
  const start = Date.now();
  const judge0Url = (process.env.JUDGE0_API_URL || "https://ce.judge0.com").replace(/\/$/, "");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (process.env.JUDGE0_API_KEY) {
    headers["X-RapidAPI-Key"] = process.env.JUDGE0_API_KEY;
  }

  const res = await fetch(
    `${judge0Url}/submissions?base64_encoded=false&wait=true`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        source_code: code,
        language_id: JUDGE0_LANG_IDS[language] || 71,
        stdin,
      }),
      signal: AbortSignal.timeout(20000),
    }
  );

  if (!res.ok) {
    throw new Error(`Judge0 sandbox returned status ${res.status}`);
  }
  const data = await res.json();
  return {
    stdout: String(data.stdout || "").trim(),
    stderr: String(data.stderr || data.compile_output || data.message || "").trim(),
    executionTimeMs: Math.round(Number(data.time || 0) * 1000) || Date.now() - start,
  };
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to run or submit code." }, { status: 401 });
  }

  try {
    const { problemId, language, code, mode, customInput } = await req.json();

    if (!problemId || !code || !["python", "java", "cpp"].includes(language)) {
      return NextResponse.json(
        { error: "Valid problemId, language (python/java/cpp), and code are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const problem = db
      .prepare("SELECT * FROM coding_problems WHERE id = ?")
      .get(Number(problemId)) as
      | {
          id: number;
          sample_input: string;
          sample_output: string;
          hidden_tests_json: string;
        }
      | undefined;

    if (!problem) {
      return NextResponse.json({ error: "Coding problem not found." }, { status: 404 });
    }

    if (mode === "run") {
      const stdin = typeof customInput === "string" ? customInput : problem.sample_input;
      const result = await runInSandbox(language, code, stdin);
      const passedSample =
        typeof customInput !== "string" &&
        !result.stderr &&
        result.stdout.trim() === problem.sample_output.trim();

      return NextResponse.json({
        mode: "run",
        stdout: result.stdout,
        stderr: result.stderr,
        executionTimeMs: result.executionTimeMs,
        passedSample,
        expectedSample: problem.sample_output.trim(),
      });
    }

    // Submit mode: evaluate against all hidden test cases
    const tests = JSON.parse(problem.hidden_tests_json) as Array<{
      input: string;
      expected_output: string;
    }>;

    let passed = 0;
    let totalTime = 0;
    let lastStdout = "";
    let lastStderr = "";
    const testResults: Array<{
      index: number;
      passed: boolean;
      expected: string;
      actual: string;
      stderr: string;
    }> = [];

    for (let i = 0; i < tests.length; i++) {
      const t = tests[i];
      const res = await runInSandbox(language, code, t.input);
      totalTime += res.executionTimeMs;
      lastStdout = res.stdout;
      lastStderr = res.stderr;
      const ok = !res.stderr && res.stdout.trim() === t.expected_output.trim();
      if (ok) passed++;
      testResults.push({
        index: i + 1,
        passed: ok,
        expected: t.expected_output.trim(),
        actual: res.stdout,
        stderr: res.stderr,
      });
    }

    const total = tests.length;
    const passPct = total > 0 ? Math.round((passed / total) * 1000) / 10 : 0;
    const status =
      passed === total ? "Accepted" : passed > 0 ? "Partial Pass" : "Wrong Answer / Error";

    db.prepare(
      `INSERT INTO coding_submissions (
         user_id, problem_id, language, code, passed_tests, total_tests,
         pass_percentage, status, execution_time_ms, stdout, stderr
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      problem.id,
      language,
      code,
      passed,
      total,
      passPct,
      status,
      totalTime,
      lastStdout,
      lastStderr
    );

    return NextResponse.json({
      mode: "submit",
      status,
      passedTests: passed,
      totalTests: total,
      passPercentage: passPct,
      executionTimeMs: totalTime,
      testResults,
    });
  } catch (error) {
    console.error("Code execution error:", error);
    return NextResponse.json(
      {
        error:
          "Sandboxed execution service is currently unreachable. Configure JUDGE0_API_URL in .env.local or check internet connectivity.",
      },
      { status: 503 }
    );
  }
}
