"use client";

import React, { useEffect, useState } from "react";
import { Database, Search, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface QuestionRow {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  difficulty: string;
  source_type: string;
  explanation: string;
  shortcut: string;
  subject_name: string;
  topic_name: string;
}

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [subjects, setSubjects] = useState<Array<{ slug: string; name: string }>>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [subject, setSubject] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [sourceType, setSourceType] = useState("all");
  const [search, setSearch] = useState("");
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/syllabus")
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects || []));
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      limit: "15",
      subject,
      difficulty,
      sourceType,
      q: search,
    });
    fetch(`/api/questions?${params.toString()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setQuestions(d.questions || []);
        setTotal(d.total || 0);
        setTotalPages(d.totalPages || 1);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, subject, difficulty, sourceType, search]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Database className="w-6 h-6 text-blue-600" /> Structured Question Bank
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Browse <strong>{total}</strong> questions with transparent provenance labels, difficulty tags, and explanations.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search keywords or topics..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>

          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={sourceType}
            onChange={(e) => {
              setSourceType(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">All Provenance Labels</option>
            <option value="Original TCS NQT-Style">Original TCS NQT-Style</option>
            <option value="Public Previous-Year Pattern">Public Previous-Year Pattern</option>
            <option value="Verified Official Sample">Verified Official Sample</option>
          </select>
        </div>

        {/* Questions List */}
        {loading ? (
          <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        ) : (
          <div className="space-y-4">
            {questions.map((q) => {
              const isOpen = Boolean(revealed[q.id]);
              return (
                <div
                  key={q.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                        {q.subject_name} • {q.topic_name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-medium">
                        {q.source_type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 font-medium">
                        {q.difficulty}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className="text-blue-600 font-semibold flex items-center gap-1"
                    >
                      {isOpen ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Hide Answer
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Show Answer
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-sm font-medium whitespace-pre-wrap">
                    {q.question_text}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    <div><strong>A.</strong> {q.option_a}</div>
                    <div><strong>B.</strong> {q.option_b}</div>
                    <div><strong>C.</strong> {q.option_c}</div>
                    <div><strong>D.</strong> {q.option_d}</div>
                  </div>

                  {isOpen && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1">
                      <div>
                        <strong>Correct Answer:</strong> Option {q.correct_option}
                      </div>
                      <div>
                        <strong>Explanation:</strong> {q.explanation}
                      </div>
                      {q.shortcut && (
                        <div className="text-blue-600 dark:text-blue-400">
                          <strong>Shortcut:</strong> {q.shortcut}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
