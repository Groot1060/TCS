"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MonitorPlay,
  Clock,
  CheckCircle2,
  ShieldAlert,
  Sliders,
  Play,
  Layers,
  Flame,
  Search,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";

interface MockTestItem {
  id: number;
  title: string;
  description: string;
  pattern_type: string;
  config_json: string;
  total_questions: number;
  total_minutes: number;
}

interface CompletedMockInfo {
  mock_test_id: number;
  best_score: number;
  attempts: number;
}

interface SubjectItem {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  default_questions: number;
  default_minutes: number;
  question_count: number;
}

export default function MockTestsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [mockTests, setMockTests] = useState<MockTestItem[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<number, CompletedMockInfo>>({});
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [selectedMock, setSelectedMock] = useState<MockTestItem | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [mockSearch, setMockSearch] = useState("");
  const [mockFilter, setMockFilter] = useState<"all" | "pending" | "completed">("all");
  const [mockPage, setMockPage] = useState(1);

  const [customCounts, setCustomCounts] = useState<Record<string, number>>({
    "numerical-ability": 20,
    "verbal-ability": 20,
    "reasoning-ability": 20,
    "advanced-quant-logical": 20,
    "programming-and-coding": 20,
  });
  const [strictMode, setStrictMode] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
      return;
    }
    fetch("/api/syllabus", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const list = (d.mockTests || []) as MockTestItem[];
        setMockTests(list);
        setSubjects(d.subjects || []);
        const map: Record<number, CompletedMockInfo> = {};
        (d.completedMocks || []).forEach((cm: CompletedMockInfo) => {
          map[cm.mock_test_id] = cm;
        });
        setCompletedMap(map);
        if (list.length > 0) setSelectedMock(list[0]);
      });
  }, [user, authLoading, router]);

  const startPresetMock = async (mockId: number) => {
    setError("");
    setStarting(true);
    try {
      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "full_mock", mockTestId: mockId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start mock test");
      router.push(`/exam/${data.attemptId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start");
      setStarting(false);
    }
  };

  const startCustomMock = async () => {
    setError("");
    setStarting(true);
    try {
      const customSections = subjects
        .filter((s) => (customCounts[s.slug] || 0) > 0)
        .map((s) => ({
          subjectSlug: s.slug,
          name: s.name,
          count: customCounts[s.slug],
          minutes: Math.max(
            5,
            Math.round((customCounts[s.slug] / s.default_questions) * s.default_minutes)
          ),
        }));

      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "full_mock",
          customSections,
          strictNoBacktrack: strictMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start custom mock");
      router.push(`/exam/${data.attemptId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start");
      setStarting(false);
    }
  };

  const startSectionMock = async (subjectSlug: string) => {
    setError("");
    setStarting(true);
    try {
      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "section_mock", subjectSlug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start section mock");
      router.push(`/exam/${data.attemptId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start");
      setStarting(false);
    }
  };

  const featuredMocks = mockTests.filter((m) => m.pattern_type !== "high_prob_100");
  const highProbMocks = mockTests.filter((m) => m.pattern_type === "high_prob_100");

  const filteredHighProb = highProbMocks.filter((m) => {
    const done = Boolean(completedMap[m.id]);
    if (mockFilter === "completed" && !done) return false;
    if (mockFilter === "pending" && done) return false;
    if (mockSearch.trim()) {
      const q = mockSearch.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(filteredHighProb.length / pageSize));
  const pagedHighProb = filteredHighProb.slice(
    (mockPage - 1) * pageSize,
    mockPage * pageSize
  );
  const completedHighProbCount = highProbMocks.filter((m) => completedMap[m.id]).length;

  const parsedSelected = selectedMock
    ? (JSON.parse(selectedMock.config_json) as {
        strictNoBacktrack?: boolean;
        sections?: Array<{ name: string; count: number; minutes: number }>;
        codingSection?: { name: string; count: number; minutes: number };
      })
    : null;

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Full-Length &amp; Section-Wise Mock Tests</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Includes 100 High-Probability Full Mock Tests in the exact TCS NQT pattern (80 MCQs + 2 Live Coding Problems = 191 min), plus custom &amp; section tests.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Featured Mock Presets + Instructions Panel */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <h2 className="font-bold text-sm uppercase tracking-wider text-slate-500">
              Featured Exam Patterns
            </h2>
            {featuredMocks.map((mt) => (
              <button
                key={mt.id}
                onClick={() => setSelectedMock(mt)}
                className={`w-full text-left p-5 rounded-2xl border transition ${
                  selectedMock?.id === mt.id
                    ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0B1F3A] text-white">
                    {mt.total_questions} Questions
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {mt.total_minutes} min
                  </span>
                </div>
                <h3 className="font-bold text-base">{mt.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {mt.description}
                </p>
              </button>
            ))}
          </div>

          {/* Pre-Test Instructions Panel */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
            {selectedMock && parsedSelected ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <h2 className="text-xl font-bold">{selectedMock.title}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Read the examination instructions carefully before starting.
                    </p>
                  </div>
                  <button
                    onClick={() => startPresetMock(selectedMock.id)}
                    disabled={starting}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md"
                  >
                    <Play className="w-4 h-4" />
                    {starting ? "Preparing Exam..." : "Start Test"}
                  </button>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Total Questions</div>
                    <div className="text-lg font-bold">{selectedMock.total_questions} MCQs</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Total Duration</div>
                    <div className="text-lg font-bold">{selectedMock.total_minutes} Minutes</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <div className="text-xs text-slate-500">Marking Scheme</div>
                    <div className="text-lg font-bold">+1 / 0 Negative</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-sm mb-2.5">Section Distribution</h3>
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5">Section</th>
                          <th className="px-4 py-2.5">Questions</th>
                          <th className="px-4 py-2.5">Suggested Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {parsedSelected.sections?.map((sec) => (
                          <tr key={sec.name}>
                            <td className="px-4 py-2.5 font-medium">{sec.name}</td>
                            <td className="px-4 py-2.5">{sec.count} MCQs</td>
                            <td className="px-4 py-2.5">{sec.minutes} min</td>
                          </tr>
                        ))}
                        {parsedSelected.codingSection && (
                          <tr className="bg-emerald-50/50 dark:bg-emerald-950/20">
                            <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-300">
                              {parsedSelected.codingSection.name}
                            </td>
                            <td className="px-4 py-2.5 font-semibold">
                              {parsedSelected.codingSection.count} Live Problems
                            </td>
                            <td className="px-4 py-2.5">
                              {parsedSelected.codingSection.minutes} min
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                  <div className="font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-blue-600" /> Exam Rules &amp; Palette Legend
                  </div>
                  <ul className="space-y-1 list-disc pl-5">
                    <li>All questions are Original TCS NQT-Style high-probability practice questions with zero negative marking.</li>
                    <li>Answers are auto-saved continuously. The test auto-submits when the countdown reaches 00:00.</li>
                    <li>Palette colors: <strong>Green</strong> = Answered, <strong>Red</strong> = Not Answered, <strong>Purple</strong> = Marked for Review, <strong>Grey</strong> = Not Visited.</li>
                    {parsedSelected.strictNoBacktrack && (
                      <li className="text-amber-600 dark:text-amber-400 font-medium">
                        Strict 2026 Mode: Backtracking to previously answered questions is locked in this preset.
                      </li>
                    )}
                  </ul>
                </div>
              </>
            ) : (
              <div className="text-sm text-slate-500">Loading exam configurations...</div>
            )}
          </div>
        </div>

        {/* 100 High-Probability Full Mock Tests Series */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" /> 100 High-Probability Full Mock Tests
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                100 distinct 100-question papers weighted toward high-probability TCS NQT concepts •{" "}
                <strong>{completedHighProbCount} / {highProbMocks.length}</strong> Completed
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={mockSearch}
                  onChange={(e) => {
                    setMockSearch(e.target.value);
                    setMockPage(1);
                  }}
                  placeholder="Search mock # or focus..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <select
                value={mockFilter}
                onChange={(e) => {
                  setMockFilter(e.target.value as "all" | "pending" | "completed");
                  setMockPage(1);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                <option value="all">All ({highProbMocks.length})</option>
                <option value="pending">Not Attempted</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Quick Range Tabs */}
          {totalPages > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                const startNum = i * pageSize + 1;
                const endNum = Math.min(filteredHighProb.length, (i + 1) * pageSize);
                return (
                  <button
                    key={p}
                    onClick={() => setMockPage(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      mockPage === p
                        ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    Mocks {startNum}–{endNum}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pagedHighProb.map((mt) => {
              const comp = completedMap[mt.id];
              return (
                <div
                  key={mt.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition ${
                    selectedMock?.id === mt.id
                      ? "border-blue-600 bg-blue-50/40 dark:bg-blue-950/20"
                      : "border-slate-200 dark:border-slate-800 hover:border-blue-400"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                        {mt.total_questions} Qs • {mt.total_minutes}m
                      </span>
                      {comp ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center gap-1">
                          <Trophy className="w-3 h-3" /> {comp.best_score}%
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">New</span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm leading-snug">{mt.title}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {mt.description}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedMock(mt)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => startPresetMock(mt.id)}
                      disabled={starting}
                      className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1 transition"
                    >
                      <Play className="w-3 h-3" /> {comp ? "Retake" : "Start"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Paper Configurator */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sliders className="w-5 h-5 text-blue-600" /> Custom Paper Configurator
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Customize question counts per section to match any upcoming TCS NQT hiring pattern.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={strictMode}
                onChange={(e) => setStrictMode(e.target.checked)}
                className="rounded border-slate-300"
              />
              Strict No-Backtrack Mode
            </label>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {subjects.map((s) => (
              <div
                key={s.slug}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="text-xs font-bold truncate">{s.short_name}</div>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={customCounts[s.slug] ?? 20}
                  onChange={(e) =>
                    setCustomCounts((prev) => ({
                      ...prev,
                      [s.slug]: Math.max(0, Math.min(50, Number(e.target.value))),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-semibold"
                />
                <div className="text-[11px] text-slate-500">
                  Available: {s.question_count}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              onClick={startCustomMock}
              disabled={starting}
              className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition flex items-center gap-2"
            >
              <MonitorPlay className="w-4 h-4" /> Launch Custom Mock (
              {Object.values(customCounts).reduce((a, b) => a + b, 0)} Qs)
            </button>
          </div>
        </div>

        {/* Section-Wise Mock Tests */}
        <div>
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" /> Section-Wise Mock Tests
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((s) => (
              <div
                key={s.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>{s.default_questions} Questions</span>
                    <span>{s.default_minutes} Minutes</span>
                  </div>
                  <h3 className="font-bold text-base">{s.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    {s.description}
                  </p>
                </div>
                <button
                  onClick={() => startSectionMock(s.slug)}
                  disabled={starting}
                  className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-sm font-semibold transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Start Section Mock
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
