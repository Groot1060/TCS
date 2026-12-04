"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpenCheck, Play, Filter, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";

interface Subject {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  question_count: number;
}

interface Topic {
  id: number;
  subject_id: number;
  subject_slug: string;
  subject_name: string;
  slug: string;
  name: string;
  priority: "High" | "Medium" | "Low";
  question_count: number;
}

export default function TopicPracticePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activeSubject, setActiveSubject] = useState<string>("numerical-ability");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [count, setCount] = useState<number>(20);
  const [difficulty, setDifficulty] = useState<string>("Mixed");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
      return;
    }
    fetch("/api/syllabus")
      .then((r) => r.json())
      .then((d) => {
        setSubjects(d.subjects || []);
        setTopics(d.topics || []);
      });
  }, [user, authLoading, router]);

  const visibleTopics = topics.filter((t) => t.subject_slug === activeSubject);

  const startPractice = async (topicOverride?: string) => {
    setError("");
    setStarting(true);
    try {
      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "topic_practice",
          subjectSlug: activeSubject,
          topicSlug: topicOverride ?? selectedTopic,
          count,
          difficulty,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start practice");
      router.push(`/exam/${data.attemptId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start");
      setStarting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-blue-600" /> Topic-Wise Practice
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Master every TCS NQT syllabus topic across 5 subjects. Choose 10, 20, 30, 50, or 100 questions and target your difficulty level.
          </p>
        </div>

        {/* Practice Controls Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Question Count</label>
            <div className="flex gap-1.5">
              {[10, 20, 30, 50, 100].map((c) => (
                <button
                  key={c}
                  onClick={() => setCount(c)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                    count === c
                      ? "bg-blue-600 text-white border-blue-600"
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Difficulty</label>
            <div className="flex gap-1.5">
              {["Easy", "Medium", "Hard", "Mixed"].map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                    difficulty === d
                      ? "bg-[#0B1F3A] dark:bg-blue-600 text-white border-transparent"
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Selected Topic
            </label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="all">All Topics in Subject</option>
              {visibleTopics.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name} ({t.question_count} Qs)
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => startPractice()}
            disabled={starting}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <Play className="w-4 h-4" />
            {starting ? "Starting..." : "Start Practice"}
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Subject Tabs */}
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <button
              key={s.slug}
              onClick={() => {
                setActiveSubject(s.slug);
                setSelectedTopic("all");
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeSubject === s.slug
                  ? "bg-[#0B1F3A] dark:bg-blue-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400"
              }`}
            >
              {s.short_name}{" "}
              <span className="text-xs opacity-75">({s.question_count})</span>
            </button>
          ))}
        </div>

        {/* Topics Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleTopics.map((t) => (
            <div
              key={t.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-blue-400 transition shadow-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      t.priority === "High"
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : t.priority === "Medium"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {t.priority} Priority
                  </span>
                  <span className="text-xs text-slate-500">
                    {t.question_count} Qs
                  </span>
                </div>
                <div className="font-semibold text-sm truncate">{t.name}</div>
              </div>
              <button
                onClick={() => startPractice(t.slug)}
                disabled={starting || t.question_count === 0}
                className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-600 text-blue-600 dark:text-blue-300 hover:text-white text-xs font-semibold transition shrink-0 flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Practice
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
