"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Clock, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";

interface AnalyticsData {
  subjectPerformance: Array<{
    name: string;
    fullName: string;
    attempted: number;
    correct: number;
    accuracy: number;
    avgTime: number;
  }>;
  scoreTrend: Array<{
    label: string;
    title: string;
    score: number;
  }>;
  recentTests: Array<{
    id: number;
    title: string;
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    scorePercentage: number;
    timeTakenSeconds: number;
    completedAt: string;
  }>;
  recommendedTopics: Array<{
    id: number;
    name: string;
    subject_name: string;
    accuracy: number;
    attempted: number;
  }>;
}

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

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

  if (authLoading || loading) {
    return (
      <AppShell>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-600" /> Performance Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Track your subject-wise accuracy, time management per question, and score progression across tests.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-sm mb-4">Subject-Wise Accuracy (%)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.subjectPerformance || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-sm mb-4 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-600" /> Score Progression Over Tests
            </h2>
            <div className="h-64">
              {data?.scoreTrend && data.scoreTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.scoreTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-500">
                  Complete at least 1 test to view score progression.
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-sm mb-4 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-600" /> Average Time Per Question (Seconds)
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.subjectPerformance || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="avgTime" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-sm mb-4">Priority Topics to Practice Next</h2>
            <div className="space-y-2.5">
              {data?.recommendedTopics.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold">{t.name}</div>
                    <div className="text-slate-500">{t.subject_name}</div>
                  </div>
                  <div className="font-bold text-blue-600">
                    {t.attempted > 0 ? `${t.accuracy}%` : "Unattempted"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All Completed Tests Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm overflow-x-auto">
          <h2 className="font-bold text-base mb-4">Completed Test History</h2>
          {data?.recentTests && data.recentTests.length > 0 ? (
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Test Name</th>
                  <th className="px-4 py-2.5">Score</th>
                  <th className="px-4 py-2.5">Correct / Total</th>
                  <th className="px-4 py-2.5">Time Taken</th>
                  <th className="px-4 py-2.5">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.recentTests.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-2.5 font-medium">{t.title}</td>
                    <td className="px-4 py-2.5 font-bold text-blue-600">
                      {t.scorePercentage}%
                    </td>
                    <td className="px-4 py-2.5">
                      {t.correctCount} / {t.totalQuestions}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-500">
                      {Math.floor(t.timeTakenSeconds / 60)}m {t.timeTakenSeconds % 60}s
                    </td>
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/results/${t.id}`}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        View Analysis
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-slate-500">No tests completed yet.</p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
