"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  Lightbulb,
  Zap,
  ArrowLeft,
  BookmarkX,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { AppShell } from "@/components/AppShell";

interface ResultQuestion {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  difficulty: string;
  source_type: string;
  explanation: string;
  shortcut: string;
  subject_short: string;
  topic_name: string;
}

export default function TestResultPage() {
  const params = useParams<{ attemptId: string }>();
  const router = useRouter();
  const attemptId = params.attemptId;

  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState<Record<string, unknown> | null>(null);
  const [questions, setQuestions] = useState<ResultQuestion[]>([]);
  const [codingProblems, setCodingProblems] = useState<Array<Record<string, unknown>>>([]);
  const [filter, setFilter] = useState<"all" | "correct" | "incorrect" | "unattempted">("all");

  useEffect(() => {
    fetch(`/api/exams/${attemptId}`, { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/auth");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (!d) return;
        if (d.attempt?.status === "in_progress") {
          router.replace(`/exam/${attemptId}`);
          return;
        }
        setAttempt(d.attempt);
        setQuestions(d.questions || []);
        setCodingProblems(d.codingProblems || []);
        setLoading(false);
      });
  }, [attemptId, router]);

  if (loading || !attempt) {
    return (
      <AppShell>
        <div className="animate-pulse h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </AppShell>
    );
  }

  const answers = (attempt.answers || {}) as Record<
    string,
    { selected?: string; timeSpent?: number }
  >;
  const sectionBreakdown = (attempt.sectionBreakdown || []) as Array<{
    name: string;
    total: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    timeSpent: number;
  }>;
  const topicBreakdown = (attempt.topicBreakdown || []) as Array<{
    name: string;
    subject: string;
    total: number;
    attempted: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    timeSpent: number;
  }>;
  const difficultyBreakdown = (attempt.difficultyBreakdown || []) as Array<{
    difficulty: string;
    total: number;
    attempted: number;
    correct: number;
    accuracy: number;
  }>;

  const totalQ = Number(attempt.total_questions || 0);
  const correct = Number(attempt.correct_count || 0);
  const incorrect = Number(attempt.incorrect_count || 0);
  const unattempted = Number(attempt.unattempted_count || 0);
  const attempted = Number(attempt.attempted_count || 0);
  const timeTaken = Number(attempt.time_taken_seconds || 0);
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : 0;
  const avgTimePerQ = totalQ > 0 ? Math.round(timeTaken / totalQ) : 0;

  const pieData = [
    { name: "Correct", value: correct, color: "#10b981" },
    { name: "Incorrect", value: incorrect, color: "#ef4444" },
    { name: "Unattempted", value: unattempted, color: "#94a3b8" },
  ];

  const weakTopics = [...topicBreakdown]
    .filter((t) => t.attempted > 0 && t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy);

  const slowQuestions = questions
    .map((q, idx) => ({
      index: idx + 1,
      topic: q.topic_name,
      timeSpent: answers[String(q.id)]?.timeSpent || 0,
    }))
    .filter((x) => x.timeSpent >= 90)
    .sort((a, b) => b.timeSpent - a.timeSpent)
    .slice(0, 5);

  const filteredQuestions = questions.filter((q) => {
    const sel = answers[String(q.id)]?.selected;
    if (filter === "correct") return sel === q.correct_option;
    if (filter === "incorrect") return Boolean(sel) && sel !== q.correct_option;
    if (filter === "unattempted") return !sel;
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold">{String(attempt.title)} — Result Report</h1>
          </div>
          <Link
            href="/mistakes"
            className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5"
          >
            <BookmarkX className="w-4 h-4" /> Review in Mistake Book
          </Link>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Total Score", value: `${attempt.score_percentage}%`, cls: "text-blue-600" },
            { label: "Correct", value: correct, cls: "text-emerald-600" },
            { label: "Incorrect", value: incorrect, cls: "text-rose-600" },
            { label: "Unattempted", value: unattempted, cls: "text-slate-500" },
            { label: "Accuracy", value: `${accuracy}%`, cls: "text-indigo-600" },
            { label: "Avg Time / Q", value: `${avgTimePerQ}s`, cls: "text-amber-600" },
          ].map((k) => (
            <div
              key={k.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm"
            >
              <div className="text-xs text-slate-500">{k.label}</div>
              <div className={`text-2xl font-bold mt-1 ${k.cls}`}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-sm mb-4">Section-Wise Accuracy (%)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectionBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-sm mb-4">Response Distribution</h2>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Personalized Recommendations & Difficulty Breakdown */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" /> Personalized Recommendations
            </h2>
            {weakTopics.length > 0 ? (
              <ul className="space-y-2 text-xs">
                {weakTopics.slice(0, 5).map((t) => (
                  <li
                    key={t.name}
                    className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between"
                  >
                    <span>
                      <strong>{t.name}</strong> ({t.subject}) — {t.accuracy}% accuracy ({t.incorrect} wrong)
                    </span>
                    <Link
                      href="/practice"
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Practice
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-600 font-medium">
                Strong performance across attempted topics! Increase difficulty to Hard or take a Full Mock next.
              </p>
            )}
            {slowQuestions.length > 0 && (
              <div className="pt-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="font-semibold mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Time-Heavy Questions (&ge; 90s):
                </div>
                {slowQuestions.map((sq) => (
                  <span
                    key={sq.index}
                    className="inline-block mr-2 mb-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800"
                  >
                    Q{sq.index} ({sq.topic}): {sq.timeSpent}s
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="font-bold text-sm">Difficulty-Wise Performance</h2>
            <div className="space-y-3">
              {difficultyBreakdown.map((d) => (
                <div
                  key={d.difficulty}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold">{d.difficulty}</div>
                    <div className="text-slate-500">
                      {d.correct}/{d.total} correct ({d.attempted} attempted)
                    </div>
                  </div>
                  <div className="text-sm font-bold text-blue-600">{d.accuracy}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coding Problems Results (if present) */}
        {codingProblems.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-base">Part B: Advanced Coding Performance</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {codingProblems.map((cp, idx) => {
                const cfg = (attempt.config || {}) as {
                  codingResults?: Record<
                    string,
                    { status?: string; passedTests?: number; totalTests?: number; passPercentage?: number }
                  >;
                };
                const res = cfg.codingResults?.[String(cp.id)];
                return (
                  <div
                    key={String(cp.id)}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">
                        Problem {idx + 1}: {String(cp.title)}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          res?.passPercentage === 100
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : res
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                        }`}
                      >
                        {res
                          ? `${res.status || "Submitted"} (${res.passedTests ?? 0}/${res.totalTests ?? 0} • ${res.passPercentage ?? 0}%)`
                          : "Not Submitted"}
                      </span>
                    </div>
                    {cp.solution_explanation ? (
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
                        <strong>Solution Approach:</strong> {String(cp.solution_explanation)}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Question-by-Question Solutions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-base">Detailed Solutions &amp; Shortcuts</h2>
            <div className="flex gap-1.5 text-xs">
              {(["all", "correct", "incorrect", "unattempted"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg font-semibold capitalize ${
                    filter === f
                      ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredQuestions.map((q, i) => {
              const sel = answers[String(q.id)]?.selected;
              const isCorrect = sel === q.correct_option;
              const isUnattempted = !sel;

              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-500">
                      #{i + 1} • {q.subject_short} • {q.topic_name} ({q.difficulty})
                    </span>
                    {isUnattempted ? (
                      <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
                        <MinusCircle className="w-4 h-4" /> Unattempted
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                        <XCircle className="w-4 h-4" /> Incorrect (Your Answer: {sel})
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-medium whitespace-pre-wrap">
                    {q.question_text}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    {(
                      [
                        ["A", q.option_a],
                        ["B", q.option_b],
                        ["C", q.option_c],
                        ["D", q.option_d],
                      ] as const
                    ).map(([letter, text]) => {
                      const isAns = letter === q.correct_option;
                      const isUserWrong = letter === sel && !isAns;
                      return (
                        <div
                          key={letter}
                          className={`p-2.5 rounded-lg border ${
                            isAns
                              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 font-semibold"
                              : isUserWrong
                              ? "bg-rose-50 dark:bg-rose-950/40 border-rose-500"
                              : "border-slate-200 dark:border-slate-800"
                          }`}
                        >
                          <strong>{letter}.</strong> {text}
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl text-xs space-y-1">
                    <div>
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                    {q.shortcut && (
                      <div className="text-blue-600 dark:text-blue-400 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          <strong>Shortcut:</strong> {q.shortcut}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
