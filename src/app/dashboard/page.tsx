"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MonitorPlay,
  Layers,
  BookOpenCheck,
  BookmarkX,
  BarChart3,
  Zap,
  Flame,
  Trophy,
  Target,
  CheckCircle2,
  XCircle,
  Flag,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";

interface DashboardData {
  stats: {
    mockTestsAttempted: number;
    totalTestsCompleted: number;
    averageScore: number;
    highestScore: number;
    accuracy: number;
    totalQuestionsSolved: number;
    incorrectAnswers: number;
    markedForReview: number;
    activeMistakes: number;
    strongestSubject: string;
    weakestSubject: string;
    streakDays: number;
    overallProgress: number;
    codingSolved: number;
  };
  recentTests: Array<{
    id: number;
    title: string;
    mode: string;
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    scorePercentage: number;
    timeTakenSeconds: number;
    completedAt: string;
  }>;
  recommendedTopics: Array<{
    id: number;
    slug: string;
    name: string;
    subject_name: string;
    priority: string;
    attempted: number;
    accuracy: number;
  }>;
  inProgressAttempt: {
    id: number;
    title: string;
    total_questions: number;
  } | null;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingDaily, setStartingDaily] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
      return;
    }
    if (user) {
      fetch("/api/dashboard", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setData(d))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const startDailyChallenge = async () => {
    setStartingDaily(true);
    try {
      const res = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "daily_challenge" }),
      });
      const json = await res.json();
      if (res.ok && json.attemptId) {
        router.push(`/exam/${json.attemptId}`);
      }
    } finally {
      setStartingDaily(false);
    }
  };

  if (authLoading || loading) {
    return (
      <AppShell>
        <div className="animate-pulse space-y-6">
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  const s = data?.stats;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#0B1F3A] to-[#163A6B] text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-200">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              {s?.streakDays || 1}-Day Study Streak • Target: TCS {user?.target_role}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Welcome back, {user?.name}
            </h1>
            <p className="text-sm text-slate-300">
              Practice Smart. Analyze Mistakes. Crack TCS NQT.
            </p>
          </div>

          <div className="w-full md:w-64 bg-white/10 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Overall Preparation Progress</span>
              <span>{s?.overallProgress ?? 0}%</span>
            </div>
            <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-400 rounded-full transition-all duration-500"
                style={{ width: `${s?.overallProgress ?? 0}%` }}
              />
            </div>
            <div className="text-[11px] text-blue-200">
              Coding Problems Solved: {s?.codingSolved ?? 0}
            </div>
          </div>
        </div>

        {/* Resume In-Progress Test Banner */}
        {data?.inProgressAttempt && (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <div className="font-semibold text-sm">
                  Unfinished Examination: {data.inProgressAttempt.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Your answers are auto-saved. Resume where you left off.
                </div>
              </div>
            </div>
            <Link
              href={`/exam/${data.inProgressAttempt.id}`}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap text-center"
            >
              Resume Exam
            </Link>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: "Mock Tests Attempted", value: s?.mockTestsAttempted ?? 0, icon: MonitorPlay, color: "text-blue-600" },
            { label: "Average Score", value: `${s?.averageScore ?? 0}%`, icon: TrendingUp, color: "text-indigo-600" },
            { label: "Highest Score", value: `${s?.highestScore ?? 0}%`, icon: Trophy, color: "text-amber-500" },
            { label: "Accuracy", value: `${s?.accuracy ?? 0}%`, icon: Target, color: "text-emerald-600" },
            { label: "Questions Solved", value: s?.totalQuestionsSolved ?? 0, icon: CheckCircle2, color: "text-teal-600" },
            { label: "Incorrect Answers", value: s?.incorrectAnswers ?? 0, icon: XCircle, color: "text-rose-600" },
            { label: "Marked for Review", value: s?.markedForReview ?? 0, icon: Flag, color: "text-purple-600" },
            { label: "Strongest Subject", value: s?.strongestSubject ?? "—", icon: CheckCircle2, color: "text-emerald-600" },
            { label: "Weakest Subject", value: s?.weakestSubject ?? "—", icon: AlertTriangle, color: "text-orange-600" },
            { label: "Active Mistakes", value: s?.activeMistakes ?? 0, icon: BookmarkX, color: "text-red-600" },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {m.label}
                  </span>
                  <Icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div className="text-xl font-bold truncate">{m.value}</div>
              </div>
            );
          })}
        </div>

        {/* 6 Quick-Access Cards */}
        <div>
          <h2 className="text-lg font-bold mb-3">Quick Access</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/mock-tests"
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-5 shadow-sm transition flex items-start justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center mb-3">
                  <MonitorPlay className="w-5 h-5" />
                </div>
                <h3 className="font-bold">1. Full Mock Test</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  100-Q Pro Simulator or 2026 Official Pattern
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
            </Link>

            <Link
              href="/mock-tests?tab=section"
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-5 shadow-sm transition flex items-start justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center mb-3">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-bold">2. Section-wise Mock Test</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Timed Numerical, Verbal, Reasoning, Adv &amp; Coding
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
            </Link>

            <Link
              href="/practice"
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-5 shadow-sm transition flex items-start justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mb-3">
                  <BookOpenCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold">3. Topic-wise Practice</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  91 topics • 10/20/30/50/100 Qs • Easy/Med/Hard
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition" />
            </Link>

            <Link
              href="/mistakes"
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-5 shadow-sm transition flex items-start justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mb-3">
                  <BookmarkX className="w-5 h-5" />
                </div>
                <h3 className="font-bold">4. Previous Mistakes</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Review wrong answers, add notes &amp; re-test
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 transition" />
            </Link>

            <Link
              href="/analytics"
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-5 shadow-sm transition flex items-start justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center mb-3">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="font-bold">5. Performance Analytics</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Charts, accuracy trends &amp; time management
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition" />
            </Link>

            <button
              onClick={startDailyChallenge}
              disabled={startingDaily}
              className="text-left group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 rounded-2xl p-5 shadow-sm transition flex items-start justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mb-3">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="font-bold">
                  {startingDaily ? "Starting Challenge..." : "6. Daily Practice Challenge"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  15 mixed high-probability questions in 19 mins
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 transition" />
            </button>
          </div>
        </div>

        {/* Recent History & Recommended Topics */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">Recent Test History</h2>
              <Link href="/analytics" className="text-xs text-blue-600 font-semibold">
                View All
              </Link>
            </div>
            {data?.recentTests && data.recentTests.length > 0 ? (
              <div className="space-y-3">
                {data.recentTests.slice(0, 5).map((t) => (
                  <Link
                    key={t.id}
                    href={`/results/${t.id}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="text-sm font-semibold truncate">{t.title}</div>
                      <div className="text-xs text-slate-500">
                        {t.correctCount}/{t.totalQuestions} correct •{" "}
                        {Math.round(t.timeTakenSeconds / 60)}m taken
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        t.scorePercentage >= 70
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                      }`}
                    >
                      {t.scorePercentage}%
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-slate-500">
                No completed tests yet. Start a Mock Test or Daily Challenge to see your history!
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">Recommended Topics to Improve</h2>
              <Link href="/practice" className="text-xs text-blue-600 font-semibold">
                Practice Now
              </Link>
            </div>
            <div className="space-y-2.5">
              {data?.recommendedTopics.map((topic) => (
                <Link
                  key={topic.id}
                  href={`/practice?topic=${topic.slug}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <div>
                    <div className="text-sm font-semibold">{topic.name}</div>
                    <div className="text-xs text-slate-500">
                      {topic.subject_name} • Priority: {topic.priority}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-blue-600">
                      {topic.attempted > 0 ? `${topic.accuracy}% acc` : "Not started"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
