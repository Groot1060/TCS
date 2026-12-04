"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookmarkX,
  Star,
  CheckCircle2,
  Trash2,
  Play,
  Save,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";

interface MistakeItem {
  mistake_id: number;
  question_id: number;
  selected_option: string | null;
  attempt_count: number;
  is_difficult: number;
  is_mastered: number;
  personal_note: string;
  last_attempted_at: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  difficulty: string;
  explanation: string;
  shortcut: string;
  subject_name: string;
  subject_slug: string;
  topic_name: string;
}

export default function MistakeBookPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [subjects, setSubjects] = useState<Array<{ slug: string; name: string }>>([]);
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [showMastered, setShowMastered] = useState(false);
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [startingMock, setStartingMock] = useState(false);

  const loadMistakes = (subj = subjectFilter, mastered = showMastered) => {
    fetch(
      `/api/mistakes?subject=${subj}&mastered=${mastered}`,
      { cache: "no-store" }
    )
      .then((r) => r.json())
      .then((d) => {
        const list = (d.mistakes || []) as MistakeItem[];
        setMistakes(list);
        const drafts: Record<number, string> = {};
        list.forEach((m) => {
          drafts[m.mistake_id] = m.personal_note || "";
        });
        setNotesDraft(drafts);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
      return;
    }
    if (user) {
      fetch("/api/syllabus")
        .then((r) => r.json())
        .then((d) => setSubjects(d.subjects || []));
      loadMistakes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router, subjectFilter, showMastered]);

  const updateMistake = async (
    mistakeId: number,
    patch: { is_difficult?: boolean; is_mastered?: boolean; personal_note?: string }
  ) => {
    await fetch("/api/mistakes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mistakeId, ...patch }),
    });
    loadMistakes();
  };

  const deleteMistake = async (mistakeId: number) => {
    await fetch(`/api/mistakes?id=${mistakeId}`, { method: "DELETE" });
    loadMistakes();
  };

  const startMistakeMock = async () => {
    setStartingMock(true);
    try {
      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "mistake_mock", count: 25 }),
      });
      const data = await res.json();
      if (res.ok && data.attemptId) {
        router.push(`/exam/${data.attemptId}`);
      }
    } finally {
      setStartingMock(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BookmarkX className="w-6 h-6 text-rose-600" /> Mistake Book
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Every wrong answer is preserved here until you mark it as mastered or remove it.
            </p>
          </div>
          <button
            onClick={startMistakeMock}
            disabled={startingMock || mistakes.length === 0}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Play className="w-4 h-4" />
            {startingMock ? "Creating Mock..." : "Create Mock from Mistakes"}
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold">Subject:</label>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={showMastered}
              onChange={(e) => setShowMastered(e.target.checked)}
            />
            Include Mastered Questions
          </label>
        </div>

        {loading ? (
          <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        ) : mistakes.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500">
            No active mistakes found! Take a mock test or topic practice to build your personalized revision deck.
          </div>
        ) : (
          <div className="space-y-4">
            {mistakes.map((m) => (
              <div
                key={m.mistake_id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                      {m.subject_name} • {m.topic_name}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-semibold">
                      Missed {m.attempt_count}x
                    </span>
                    <span className="text-slate-500">{m.difficulty}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateMistake(m.mistake_id, { is_difficult: !m.is_difficult })
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 ${
                        m.is_difficult
                          ? "bg-amber-100 border-amber-400 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                          : "border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      {m.is_difficult ? "Difficult" : "Mark Difficult"}
                    </button>
                    <button
                      onClick={() =>
                        updateMistake(m.mistake_id, { is_mastered: !m.is_mastered })
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 ${
                        m.is_mastered
                          ? "bg-emerald-100 border-emerald-400 text-emerald-800"
                          : "border-slate-200 dark:border-slate-700 hover:bg-emerald-50"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {m.is_mastered ? "Mastered" : "Mark Mastered"}
                    </button>
                    <button
                      onClick={() => deleteMistake(m.mistake_id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                      title="Remove from Mistake Book"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm font-medium whitespace-pre-wrap">
                  {m.question_text}
                </div>

                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  {(
                    [
                      ["A", m.option_a],
                      ["B", m.option_b],
                      ["C", m.option_c],
                      ["D", m.option_d],
                    ] as const
                  ).map(([letter, text]) => (
                    <div
                      key={letter}
                      className={`p-2.5 rounded-lg border ${
                        letter === m.correct_option
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 font-semibold"
                          : letter === m.selected_option
                          ? "bg-rose-50 dark:bg-rose-950/40 border-rose-500"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <strong>{letter}.</strong> {text}
                    </div>
                  ))}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl text-xs space-y-1">
                  <div>
                    <strong>Explanation:</strong> {m.explanation}
                  </div>
                  {m.shortcut && (
                    <div className="text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" /> <strong>Shortcut:</strong> {m.shortcut}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={notesDraft[m.mistake_id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({
                        ...prev,
                        [m.mistake_id]: e.target.value,
                      }))
                    }
                    placeholder="Add a personal revision note..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <button
                    onClick={() =>
                      updateMistake(m.mistake_id, {
                        personal_note: notesDraft[m.mistake_id] ?? "",
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
