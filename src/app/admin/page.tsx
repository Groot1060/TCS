"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, PlusCircle, Upload, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";

interface Subject {
  id: number;
  slug: string;
  name: string;
}

interface Topic {
  id: number;
  subject_id: number;
  name: string;
}

export default function AdminPanelPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [questions, setQuestions] = useState<Array<Record<string, unknown>>>([]);

  const [subjectId, setSubjectId] = useState<number>(1);
  const [topicId, setTopicId] = useState<number>(1);
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correct, setCorrect] = useState("A");
  const [difficulty, setDifficulty] = useState("Medium");
  const [sourceType, setSourceType] = useState("Original TCS NQT-Style");
  const [explanation, setExplanation] = useState("");
  const [shortcut, setShortcut] = useState("");

  const [importFormat, setImportFormat] = useState<"json" | "csv">("json");
  const [importPayload, setImportPayload] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAll = () => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setStats(d));
    fetch("/api/syllabus")
      .then((r) => r.json())
      .then((d) => {
        setSubjects(d.subjects || []);
        setTopics(d.topics || []);
      });
    fetch("/api/questions?limit=15&page=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setQuestions(d.questions || []));
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/auth");
        return;
      }
      if (user.role !== "admin") {
        router.push("/dashboard");
        return;
      }
      loadAll();
    }
  }, [user, authLoading, router]);

  const filteredTopics = topics.filter((t) => t.subject_id === Number(subjectId));

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject_id: subjectId,
        topic_id: topicId || filteredTopics[0]?.id,
        question_text: qText,
        option_a: optA,
        option_b: optB,
        option_c: optC,
        option_d: optD,
        correct_option: correct,
        difficulty,
        source_type: sourceType,
        explanation,
        shortcut,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add question");
    } else {
      setMessage(`Question #${data.id} added successfully.`);
      setQText("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      setExplanation("");
      setShortcut("");
      loadAll();
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/questions/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format: importFormat, payload: importPayload }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Import failed");
    } else {
      setMessage(`Imported ${data.inserted} questions (skipped ${data.skipped}).`);
      setImportPayload("");
      loadAll();
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/questions/${id}`, { method: "DELETE" });
    loadAll();
  };

  const summary = (stats?.summary || {}) as Record<string, number>;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" /> Admin Panel
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage questions, bulk import JSON/CSV banks, and inspect platform usage statistics.
          </p>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ["Total Questions", summary.totalQuestions ?? 0],
            ["Registered Users", summary.totalUsers ?? 0],
            ["Completed Tests", summary.totalAttempts ?? 0],
            ["Coding Problems", summary.totalCoding ?? 0],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm"
            >
              <div className="text-xs text-slate-500">{label}</div>
              <div className="text-2xl font-bold mt-1">{val}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Add Question Form */}
          <form
            onSubmit={handleAddQuestion}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3 text-xs"
          >
            <h2 className="font-bold text-base flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-blue-600" /> Add New Question
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={subjectId}
                onChange={(e) => {
                  const sid = Number(e.target.value);
                  setSubjectId(sid);
                  const firstTopic = topics.find((t) => t.subject_id === sid);
                  if (firstTopic) setTopicId(firstTopic.id);
                }}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={topicId}
                onChange={(e) => setTopicId(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {filteredTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Question text..."
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <div className="grid grid-cols-2 gap-2">
              <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" />
              <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" />
              <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" />
              <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select value={correct} onChange={(e) => setCorrect(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                <option value="A">Correct: A</option>
                <option value="B">Correct: B</option>
                <option value="C">Correct: C</option>
                <option value="D">Correct: D</option>
              </select>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <select value={sourceType} onChange={(e) => setSourceType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                <option value="Original TCS NQT-Style">Original TCS NQT-Style</option>
                <option value="Public Previous-Year Pattern">Public Previous-Year Pattern</option>
                <option value="Verified Official Sample">Verified Official Sample</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Detailed explanation..."
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <input
              value={shortcut}
              onChange={(e) => setShortcut(e.target.value)}
              placeholder="Shortcut / trick (optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              Save Question
            </button>
          </form>

          {/* Bulk JSON / CSV Import */}
          <form
            onSubmit={handleImport}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-600" /> Bulk Import (JSON / CSV)
              </h2>
              <select
                value={importFormat}
                onChange={(e) => setImportFormat(e.target.value as "json" | "csv")}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
              >
                <option value="json">JSON Array</option>
                <option value="csv">CSV</option>
              </select>
            </div>
            <p className="text-slate-500">
              Fields: <code>subject_slug, topic_slug, question_text, option_a, option_b, option_c, option_d, correct_option, difficulty, source_type, explanation, shortcut</code>
            </p>
            <textarea
              required
              rows={12}
              value={importPayload}
              onChange={(e) => setImportPayload(e.target.value)}
              placeholder={
                importFormat === "json"
                  ? '[{"subject_slug":"numerical-ability","topic_slug":"percentages","question_text":"What is 25% of 200?","option_a":"40","option_b":"50","option_c":"60","option_d":"25","correct_option":"B","difficulty":"Easy","explanation":"25% of 200 = 50."}]'
                  : "subject_slug,topic_slug,question_text,option_a,option_b,option_c,option_d,correct_option,difficulty,explanation\nnumerical-ability,percentages,What is 10% of 500?,40,50,60,70,B,Easy,10% of 500 is 50."
              }
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent font-mono"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              Import Questions
            </button>
          </form>
        </div>

        {/* Recent Questions Management */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h2 className="font-bold text-base mb-3">Latest Questions in Database</h2>
          <div className="space-y-2 text-xs">
            {questions.map((q) => (
              <div
                key={String(q.id)}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">
                    #{String(q.id)} • {String(q.question_text)}
                  </div>
                  <div className="text-slate-500">
                    {String(q.subject_name)} • {String(q.topic_name)} • {String(q.difficulty)} • Attempts: {String(q.times_attempted)}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(Number(q.id))}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                  title="Delete Question"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
