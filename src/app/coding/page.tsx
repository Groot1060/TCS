"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Editor from "@monaco-editor/react";
import {
  Code2,
  Play,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Lightbulb,
  History,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";

interface CodingProblem {
  id: number;
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  description: string;
  input_format: string;
  output_format: string;
  constraints: string;
  sample_input: string;
  sample_output: string;
  starter_python: string;
  starter_java: string;
  starter_cpp: string;
  solution_explanation: string;
}

interface SubmissionItem {
  id: number;
  problem_title: string;
  language: string;
  passed_tests: number;
  total_tests: number;
  pass_percentage: number;
  status: string;
  execution_time_ms: number;
  created_at: string;
}

export default function CodingPlaygroundPage() {
  const { user, loading: authLoading } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();

  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [selected, setSelected] = useState<CodingProblem | null>(null);
  const [language, setLanguage] = useState<"python" | "java" | "cpp">("python");
  const [code, setCode] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  const [showSolution, setShowSolution] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const loadData = () => {
    fetch("/api/coding/problems", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setProblems(d.problems || []);
        setSubmissions(d.submissions || []);
        if (!selected && d.problems?.length > 0) {
          const first = d.problems[0] as CodingProblem;
          setSelected(first);
          setCode(first.starter_python);
        }
      });
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
      return;
    }
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  const selectProblem = (p: CodingProblem) => {
    setSelected(p);
    setOutput(null);
    setError("");
    setShowSolution(false);
    setCode(
      language === "python"
        ? p.starter_python
        : language === "java"
        ? p.starter_java
        : p.starter_cpp
    );
  };

  const changeLanguage = (lang: "python" | "java" | "cpp") => {
    setLanguage(lang);
    if (selected) {
      setCode(
        lang === "python"
          ? selected.starter_python
          : lang === "java"
          ? selected.starter_java
          : selected.starter_cpp
      );
    }
  };

  const executeCode = async (mode: "run" | "submit") => {
    if (!selected) return;
    setRunning(true);
    setError("");
    setOutput(null);
    try {
      const res = await fetch("/api/coding/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: selected.id,
          language,
          code,
          mode,
          customInput: mode === "run" && useCustomInput ? customInput : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Execution failed");
      setOutput(data);
      if (mode === "submit") loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Execution failed");
    } finally {
      setRunning(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Code2 className="w-6 h-6 text-blue-600" /> Coding Practice Sandbox
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Python (default), Java, and C++ • Sandboxed remote execution with test cases
            </p>
          </div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <History className="w-4 h-4" />
            {showHistory ? "Back to Editor" : `Submissions (${submissions.length})`}
          </button>
        </div>

        {showHistory ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
            <h2 className="font-bold text-base mb-4">Your Coding Submission History</h2>
            {submissions.length > 0 ? (
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Problem</th>
                    <th className="px-4 py-2.5">Language</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Pass %</th>
                    <th className="px-4 py-2.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {submissions.map((sub) => (
                    <tr key={sub.id}>
                      <td className="px-4 py-2.5 font-medium">{sub.problem_title}</td>
                      <td className="px-4 py-2.5 uppercase text-xs">{sub.language}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            sub.pass_percentage === 100
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                          }`}
                        >
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        {sub.passed_tests}/{sub.total_tests} ({sub.pass_percentage}%)
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">
                        {sub.execution_time_ms} ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-slate-500">No submissions yet.</p>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-4">
            {/* Problem List & Statement */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 max-h-48 overflow-y-auto space-y-1">
                {problems.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectProblem(p)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                      selected?.id === p.id
                        ? "bg-blue-600 text-white"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="truncate">{p.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                        selected?.id === p.id
                          ? "bg-white/20 text-white"
                          : p.difficulty === "Easy"
                          ? "bg-emerald-100 text-emerald-700"
                          : p.difficulty === "Medium"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {p.difficulty}
                    </span>
                  </button>
                ))}
              </div>

              {selected && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-lg">{selected.title}</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                      {selected.topic}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selected.description}
                  </p>

                  <div className="space-y-2 text-xs">
                    <div>
                      <strong>Input Format:</strong>
                      <pre className="mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 whitespace-pre-wrap">
                        {selected.input_format}
                      </pre>
                    </div>
                    <div>
                      <strong>Output Format:</strong>
                      <pre className="mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 whitespace-pre-wrap">
                        {selected.output_format}
                      </pre>
                    </div>
                    <div>
                      <strong>Constraints:</strong>{" "}
                      <code className="text-blue-600 dark:text-blue-400">
                        {selected.constraints}
                      </code>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <strong>Sample Input</strong>
                        <pre className="mt-1 p-2 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono">
                          {selected.sample_input}
                        </pre>
                      </div>
                      <div>
                        <strong>Sample Output</strong>
                        <pre className="mt-1 p-2 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono">
                          {selected.sample_output}
                        </pre>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowSolution(!showSolution)}
                    className="text-xs font-semibold text-blue-600 flex items-center gap-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {showSolution ? "Hide Approach" : "View Solution Approach"}
                  </button>
                  {showSolution && (
                    <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-xs text-slate-700 dark:text-slate-300">
                      {selected.solution_explanation}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Monaco Editor & Execution Output */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold">Language:</label>
                    <select
                      value={language}
                      onChange={(e) =>
                        changeLanguage(e.target.value as "python" | "java" | "cpp")
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                    >
                      <option value="python">Python 3 (Default)</option>
                      <option value="java">Java 15</option>
                      <option value="cpp">C++ (GCC 10)</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => executeCode("run")}
                      disabled={running}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 text-emerald-600" />
                      {running ? "Running..." : "Run Code"}
                    </button>
                    <button
                      onClick={() => executeCode("submit")}
                      disabled={running}
                      className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> Submit Code
                    </button>
                  </div>
                </div>

                <div className="h-80">
                  <Editor
                    height="100%"
                    language={language === "cpp" ? "cpp" : language}
                    theme={theme === "dark" ? "vs-dark" : "light"}
                    value={code}
                    onChange={(v) => setCode(v ?? "")}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      scrollBeyondLastLine: false,
                    }}
                  />
                </div>
              </div>

              {/* Custom Input */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCustomInput}
                    onChange={(e) => setUseCustomInput(e.target.checked)}
                  />
                  Use Custom Input (for Run Code)
                </label>
                {useCustomInput && (
                  <textarea
                    rows={3}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter stdin..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-mono"
                  />
                )}
              </div>

              {/* Output Panel */}
              {error && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs">
                  {error}
                </div>
              )}

              {output && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
                  {output.mode === "run" ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">Sample Run Output</span>
                        <span className="text-slate-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {String(output.executionTimeMs)} ms
                        </span>
                      </div>
                      {output.stderr ? (
                        <pre className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-mono whitespace-pre-wrap">
                          {String(output.stderr)}
                        </pre>
                      ) : (
                        <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono whitespace-pre-wrap">
                          {String(output.stdout || "(empty output)")}
                        </pre>
                      )}
                      {typeof output.passedSample === "boolean" && !useCustomInput && (
                        <div
                          className={`font-semibold flex items-center gap-1.5 ${
                            output.passedSample ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {output.passedSample ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Sample Test Case Passed!
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> Expected:{" "}
                              {String(output.expectedSample)}
                            </>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">
                          {String(output.status)} — {String(output.passPercentage)}% Passed (
                          {String(output.passedTests)}/{String(output.totalTests)} Test Cases)
                        </span>
                        <span className="text-slate-500">
                          {String(output.executionTimeMs)} ms
                        </span>
                      </div>
                      <div className="grid sm:grid-cols-3 gap-2">
                        {(
                          (output.testResults as Array<{
                            index: number;
                            passed: boolean;
                            stderr: string;
                          }>) || []
                        ).map((tr) => (
                          <div
                            key={tr.index}
                            className={`p-2.5 rounded-xl border flex items-center gap-2 font-semibold ${
                              tr.passed
                                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                                : "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300"
                            }`}
                          >
                            {tr.passed ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                            <span>Test Case #{tr.index}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
