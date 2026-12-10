"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Editor from "@monaco-editor/react";
import {
  Clock,
  Maximize2,
  Minimize2,
  Flag,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Send,
  Calculator,
  AlertCircle,
  CheckCircle2,
  User,
  Code2,
  Play,
  XCircle,
} from "lucide-react";

interface ExamCodingProblem {
  id: number;
  slug: string;
  title: string;
  difficulty: string;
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
}

interface ExamQuestion {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  difficulty: string;
  source_type: string;
  subject_name: string;
  subject_short: string;
  topic_name: string;
}

interface SectionRange {
  name: string;
  subjectSlug: string;
  startIndex: number;
  endIndex: number;
  minutes: number;
}

interface AnswerState {
  selected?: "A" | "B" | "C" | "D" | null;
  markedForReview?: boolean;
  visited?: boolean;
  timeSpent?: number;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h.toString().padStart(2, "0")}:${m
      .toString()
      .padStart(2, "0")}:${rem.toString().padStart(2, "0")}`;
  }
  return `${m.toString().padStart(2, "0")}:${rem.toString().padStart(2, "0")}`;
}

export default function ExamSimulatorPage() {
  const params = useParams<{ attemptId: string }>();
  const router = useRouter();
  const attemptId = params.attemptId;

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("TCS NQT Examination");
  const [candidate, setCandidate] = useState<{ name: string; email: string } | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [codingProblems, setCodingProblems] = useState<ExamCodingProblem[]>([]);
  const [activeView, setActiveView] = useState<"mcq" | "coding">("mcq");
  const [activeCodingIdx, setActiveCodingIdx] = useState(0);
  const [codingLang, setCodingLang] = useState<"python" | "java" | "cpp">("python");
  const [codingCodeMap, setCodingCodeMap] = useState<Record<string, string>>({});
  const [codingRunning, setCodingRunning] = useState(false);
  const [codingOutput, setCodingOutput] = useState<Record<number, Record<string, unknown>>>({});
  const [codingError, setCodingError] = useState("");
  const [sections, setSections] = useState<SectionRange[]>([]);
  const [strictNoBacktrack, setStrictNoBacktrack] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [timeLimit, setTimeLimit] = useState(1800);
  const [timeTaken, setTimeTaken] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchNotes, setScratchNotes] = useState("");
  const [calcExpr, setCalcExpr] = useState("");
  const [calcResult, setCalcResult] = useState("");

  const answersRef = useRef(answers);
  const timeTakenRef = useRef(timeTaken);
  const codingOutputRef = useRef(codingOutput);
  const submittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    timeTakenRef.current = timeTaken;
  }, [timeTaken]);

  useEffect(() => {
    codingOutputRef.current = codingOutput;
  }, [codingOutput]);

  useEffect(() => {
    fetch(`/api/exams/${attemptId}`, { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/auth");
          return null;
        }
        return r.json();
      })
      .then((data) => {
        if (!data) return;
        if (data.attempt?.status === "completed") {
          router.replace(`/results/${attemptId}`);
          return;
        }
        setTitle(data.attempt.title);
        setCandidate(data.candidate);
        setQuestions(data.questions || []);
        const cps = (data.codingProblems || []) as ExamCodingProblem[];
        setCodingProblems(cps);
        const initCode: Record<string, string> = {};
        cps.forEach((cp) => {
          initCode[`${cp.id}:python`] = cp.starter_python;
          initCode[`${cp.id}:java`] = cp.starter_java;
          initCode[`${cp.id}:cpp`] = cp.starter_cpp;
        });
        setCodingCodeMap(initCode);
        setSections(data.attempt.config?.sections || []);
        setStrictNoBacktrack(Boolean(data.attempt.config?.strictNoBacktrack));
        setTimeLimit(data.attempt.time_limit_seconds || 1800);
        setTimeTaken(data.attempt.time_taken_seconds || 0);

        const initialAns: Record<string, AnswerState> = data.attempt.answers || {};
        if (data.questions?.length > 0) {
          const firstId = String(data.questions[0].id);
          initialAns[firstId] = { ...initialAns[firstId], visited: true };
        }
        setAnswers(initialAns);
        setLoading(false);
      });
  }, [attemptId, router]);

  const submitExam = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch(`/api/exams/${attemptId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: answersRef.current,
          codingResults: codingOutputRef.current,
          timeTakenSeconds: timeTakenRef.current,
        }),
      });
      if (res.ok) {
        router.replace(`/results/${attemptId}`);
      } else {
        const errData = await res.json().catch(() => ({}));
        setSubmitError(errData.error || "Failed to submit examination. Please try again.");
        submittedRef.current = false;
        setSubmitting(false);
      }
    } catch {
      setSubmitError("Network error while submitting. Please check your connection and retry.");
      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [attemptId, router]);

  // Countdown timer & per-question time tracking
  useEffect(() => {
    if (loading || questions.length === 0) return;
    const interval = setInterval(() => {
      setTimeTaken((prev) => {
        const next = prev + 1;
        if (next >= timeLimit) {
          clearInterval(interval);
          submitExam();
        }
        return next;
      });

      const currentQ = questions[currentIndex];
      if (currentQ) {
        const qKey = String(currentQ.id);
        setAnswers((prev) => ({
          ...prev,
          [qKey]: {
            ...prev[qKey],
            visited: true,
            timeSpent: (prev[qKey]?.timeSpent || 0) + 1,
          },
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, questions, currentIndex, timeLimit, submitExam]);

  // Auto-save every 10 seconds
  useEffect(() => {
    if (loading) return;
    const saver = setInterval(() => {
      fetch(`/api/exams/${attemptId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: answersRef.current,
          timeTakenSeconds: timeTakenRef.current,
        }),
      }).catch(() => {});
    }, 10000);
    return () => clearInterval(saver);
  }, [attemptId, loading]);

  // Prevent accidental page refresh / tab close
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!submittedRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const persistNow = (nextAnswers: Record<string, AnswerState>) => {
    fetch(`/api/exams/${attemptId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers: nextAnswers,
        timeTakenSeconds: timeTakenRef.current,
      }),
    }).catch(() => {});
  };

  const runExamCoding = async (mode: "run" | "submit") => {
    const cp = codingProblems[activeCodingIdx];
    if (!cp) return;
    const code = codingCodeMap[`${cp.id}:${codingLang}`] || "";
    setCodingRunning(true);
    setCodingError("");
    try {
      const res = await fetch("/api/coding/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: cp.id,
          language: codingLang,
          code,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Execution failed");
      setCodingOutput((prev) => ({ ...prev, [cp.id]: data }));
    } catch (e) {
      setCodingError(e instanceof Error ? e.message : "Execution failed");
    } finally {
      setCodingRunning(false);
    }
  };

  const goToQuestion = (idx: number) => {
    if (idx < 0 || idx >= questions.length) return;
    if (strictNoBacktrack && idx < currentIndex) return;
    setActiveView("mcq");
    const targetId = String(questions[idx].id);
    setAnswers((prev) => {
      const next = {
        ...prev,
        [targetId]: { ...prev[targetId], visited: true },
      };
      return next;
    });
    setCurrentIndex(idx);
  };

  const selectOption = (opt: "A" | "B" | "C" | "D") => {
    const qId = String(questions[currentIndex].id);
    setAnswers((prev) => {
      const next = {
        ...prev,
        [qId]: { ...prev[qId], visited: true, selected: opt },
      };
      persistNow(next);
      return next;
    });
  };

  const clearResponse = () => {
    const qId = String(questions[currentIndex].id);
    setAnswers((prev) => {
      const next = {
        ...prev,
        [qId]: { ...prev[qId], visited: true, selected: null },
      };
      persistNow(next);
      return next;
    });
  };

  const toggleMarkAndNext = () => {
    const qId = String(questions[currentIndex].id);
    setAnswers((prev) => {
      const next = {
        ...prev,
        [qId]: {
          ...prev[qId],
          visited: true,
          markedForReview: !prev[qId]?.markedForReview,
        },
      };
      persistNow(next);
      return next;
    });
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const saveAndNext = () => {
    persistNow(answersRef.current);
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const evaluateCalc = () => {
    try {
      const sanitized = calcExpr.replace(/[^0-9+\-*/().\s]/g, "");
      if (!sanitized) return;
      const val = Function(`"use strict"; return (${sanitized})`)();
      setCalcResult(String(val));
    } catch {
      setCalcResult("Error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-[#060b16]">
        <div className="text-sm font-semibold animate-pulse">
          Loading Examination Console...
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const currentAns = currentQ ? answers[String(currentQ.id)] || {} : {};
  const remaining = Math.max(0, timeLimit - timeTaken);

  // Palette status counts
  let answeredCount = 0;
  let notAnsweredCount = 0;
  let reviewCount = 0;
  let answeredAndReviewCount = 0;
  let notVisitedCount = 0;

  questions.forEach((q) => {
    const a = answers[String(q.id)];
    const hasAns = Boolean(a?.selected);
    const isRev = Boolean(a?.markedForReview);
    const visited = Boolean(a?.visited);

    if (hasAns && isRev) answeredAndReviewCount++;
    else if (hasAns) answeredCount++;
    else if (isRev) reviewCount++;
    else if (visited) notAnsweredCount++;
    else notVisitedCount++;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-[#060b16] text-slate-900 dark:text-slate-100 select-none">
      {/* Top Bar */}
      <header className="bg-[#0B1F3A] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <div className="font-bold text-sm sm:text-base truncate">{title}</div>
          {strictNoBacktrack && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-semibold">
              No-Backtrack Mode
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono text-sm font-bold ${
              remaining <= 300
                ? "bg-red-600 text-white animate-pulse"
                : "bg-white/10 text-blue-200"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTime(remaining)}</span>
          </div>

          <button
            onClick={() => setShowScratchpad(!showScratchpad)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
          >
            <Calculator className="w-4 h-4" /> Rough / Calc
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-300 border-l border-white/15 pl-3">
            <User className="w-3.5 h-3.5" />
            <span>{candidate?.name}</span>
          </div>

          <button
            onClick={() => setShowConfirmModal(true)}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Submit
          </button>
        </div>
      </header>

      {/* Main 3-Column Examination Console */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1600px] w-full mx-auto">
        {/* Left: Question Palette */}
        <aside className="lg:col-span-3 order-2 lg:order-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-4 h-fit lg:sticky lg:top-20">
          <div className="font-bold text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
            Question Palette
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-red-600 inline-block" />
              <span>Not Answered ({notAnsweredCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-purple-600 inline-block" />
              <span>Review ({reviewCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-slate-300 dark:bg-slate-700 inline-block" />
              <span>Not Visited ({notVisitedCount})</span>
            </div>
            <div className="col-span-2 flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-purple-600 ring-2 ring-emerald-400 inline-block" />
              <span>Answered &amp; Review ({answeredAndReviewCount})</span>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const a = answers[String(q.id)];
              const hasAns = Boolean(a?.selected);
              const isRev = Boolean(a?.markedForReview);
              const visited = Boolean(a?.visited);

              let cls =
                "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
              if (hasAns && isRev) {
                cls = "bg-purple-600 text-white ring-2 ring-emerald-400";
              } else if (hasAns) {
                cls = "bg-emerald-600 text-white";
              } else if (isRev) {
                cls = "bg-purple-600 text-white";
              } else if (visited) {
                cls = "bg-red-600 text-white";
              }

              const disabled = strictNoBacktrack && idx < currentIndex;

              return (
                <button
                  key={q.id}
                  onClick={() => goToQuestion(idx)}
                  disabled={disabled}
                  className={`h-9 rounded-lg text-xs font-bold transition ${cls} ${
                    idx === currentIndex ? "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900" : ""
                  } ${disabled ? "opacity-40 cursor-not-allowed" : "hover:opacity-90"}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center: Question & Options */}
        <section className="lg:col-span-7 order-1 lg:order-2 flex flex-col gap-4">
          {/* Section Navigation Pills */}
          {(sections.length > 1 || codingProblems.length > 0) && (
            <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
              {sections.map((sec) => {
                const isActive =
                  activeView === "mcq" &&
                  currentIndex >= sec.startIndex &&
                  currentIndex <= sec.endIndex;
                return (
                  <button
                    key={sec.name}
                    onClick={() => goToQuestion(sec.startIndex)}
                    disabled={strictNoBacktrack && sec.startIndex < currentIndex}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {sec.name}
                  </button>
                );
              })}
              {codingProblems.length > 0 && (
                <button
                  onClick={() => setActiveView("coding")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                    activeView === "coding"
                      ? "bg-emerald-600 text-white"
                      : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" /> Part B: Advanced Coding ({codingProblems.length} Problems)
                </button>
              )}
            </div>
          )}

          {activeView === "coding" && codingProblems[activeCodingIdx] ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex gap-2">
                  {codingProblems.map((cp, idx) => (
                    <button
                      key={cp.id}
                      onClick={() => {
                        setActiveCodingIdx(idx);
                        setCodingError("");
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        activeCodingIdx === idx
                          ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800"
                      }`}
                    >
                      Problem {idx + 1} ({cp.difficulty})
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={codingLang}
                    onChange={(e) =>
                      setCodingLang(e.target.value as "python" | "java" | "cpp")
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                  >
                    <option value="python">Python 3</option>
                    <option value="java">Java 15</option>
                    <option value="cpp">C++ (GCC 10)</option>
                  </select>
                  <button
                    onClick={() => runExamCoding("run")}
                    disabled={codingRunning}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5 text-emerald-600" />
                    {codingRunning ? "Running..." : "Run Sample"}
                  </button>
                  <button
                    onClick={() => runExamCoding("submit")}
                    disabled={codingRunning}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Submit Problem
                  </button>
                </div>
              </div>

              {(() => {
                const cp = codingProblems[activeCodingIdx];
                const out = codingOutput[cp.id];
                return (
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-bold text-lg">{cp.title}</h2>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-wrap">
                        {cp.description}
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <strong>Sample Input</strong>
                        <pre className="mt-1 font-mono whitespace-pre-wrap">{cp.sample_input}</pre>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <strong>Sample Output</strong>
                        <pre className="mt-1 font-mono whitespace-pre-wrap">{cp.sample_output}</pre>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      <strong>Constraints:</strong> {cp.constraints}
                    </div>

                    <div className="h-72 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      <Editor
                        height="100%"
                        language={codingLang === "cpp" ? "cpp" : codingLang}
                        theme="vs-dark"
                        value={codingCodeMap[`${cp.id}:${codingLang}`] || ""}
                        onChange={(v) =>
                          setCodingCodeMap((prev) => ({
                            ...prev,
                            [`${cp.id}:${codingLang}`]: v ?? "",
                          }))
                        }
                        options={{ minimap: { enabled: false }, fontSize: 13 }}
                      />
                    </div>

                    {codingError && (
                      <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs">
                        {codingError}
                      </div>
                    )}

                    {out && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-2">
                        {out.mode === "run" ? (
                          <div>
                            <div className="font-bold mb-1">
                              Sample Run Output{" "}
                              {out.passedSample ? (
                                <span className="text-emerald-600">(Passed!)</span>
                              ) : null}
                            </div>
                            <pre className="font-mono whitespace-pre-wrap">
                              {String(out.stderr || out.stdout || "(empty)")}
                            </pre>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 font-bold">
                            {Number(out.passPercentage) === 100 ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-amber-500" />
                            )}
                            <span>
                              {String(out.status)} — {String(out.passedTests)}/{String(out.totalTests)} Test Cases Passed ({String(out.passPercentage)}%)
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : currentQ && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    Question {currentIndex + 1} of {questions.length}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">
                      {currentQ.subject_short} • {currentQ.topic_name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        currentQ.difficulty === "Easy"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : currentQ.difficulty === "Medium"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                      }`}
                    >
                      {currentQ.difficulty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 font-medium">
                      {currentQ.source_type}
                    </span>
                  </div>
                </div>

                <div className="text-base sm:text-lg font-medium leading-relaxed whitespace-pre-wrap select-text">
                  {currentQ.question_text}
                </div>

                <div className="space-y-3 pt-2">
                  {(
                    [
                      ["A", currentQ.option_a],
                      ["B", currentQ.option_b],
                      ["C", currentQ.option_c],
                      ["D", currentQ.option_d],
                    ] as const
                  ).map(([letter, text]) => {
                    const selected = currentAns.selected === letter;
                    return (
                      <button
                        key={letter}
                        onClick={() => selectOption(letter)}
                        className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 ${
                          selected
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 ring-1 ring-blue-600"
                            : "border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                            selected
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm sm:text-base pt-0.5">{text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Navigation Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => goToQuestion(currentIndex - 1)}
                    disabled={currentIndex === 0 || strictNoBacktrack}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <button
                    onClick={clearResponse}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Clear Response
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={toggleMarkAndNext}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Flag className="w-3.5 h-3.5" />{" "}
                    {currentAns.markedForReview ? "Unmark" : "Mark for Review"} &amp; Next
                  </button>
                  <button
                    onClick={saveAndNext}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    Save &amp; Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Status & On-Screen Rough Sheet / Calculator */}
        <aside className="lg:col-span-2 order-3 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
            <div className="font-bold text-sm">Exam Status</div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Questions</span>
              <span className="font-bold">{questions.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Answered</span>
              <span className="font-bold text-emerald-600">
                {answeredCount + answeredAndReviewCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Marked Review</span>
              <span className="font-bold text-purple-600">
                {reviewCount + answeredAndReviewCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Auto-Save</span>
              <span className="font-semibold text-blue-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Active
              </span>
            </div>
          </div>

          {showScratchpad && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="font-bold text-xs flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-blue-600" /> On-Screen Calculator &amp; Scratchpad
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={calcExpr}
                  onChange={(e) => setCalcExpr(e.target.value)}
                  placeholder="e.g. (250*18)/100"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-mono"
                />
                <button
                  onClick={evaluateCalc}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
                >
                  =
                </button>
              </div>
              {calcResult && (
                <div className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg">
                  Result: <strong>{calcResult}</strong>
                </div>
              )}
              <textarea
                rows={6}
                value={scratchNotes}
                onChange={(e) => setScratchNotes(e.target.value)}
                placeholder="Rough work..."
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-mono"
              />
            </div>
          )}
        </aside>
      </div>

      {/* Submission Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-lg font-bold">
              <AlertCircle className="w-6 h-6 text-amber-500" />
              <span>Confirm Examination Submission</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You have answered{" "}
              <strong>{answeredCount + answeredAndReviewCount}</strong> out of{" "}
              <strong>{questions.length}</strong> questions. Remaining time:{" "}
              <strong>{formatTime(remaining)}</strong>.
            </p>
            {submitError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
                {submitError}
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
              >
                Return to Exam
              </button>
              <button
                onClick={submitExam}
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
              >
                {submitting ? "Evaluating..." : "Submit Final Test"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
