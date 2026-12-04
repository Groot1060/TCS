"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  MonitorPlay,
  Code2,
  BarChart3,
  BookmarkX,
  CheckCircle2,
  ArrowRight,
  Sun,
  Moon,
  ShieldCheck,
  Clock,
  Layers,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/components/AuthProvider";

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060b16] text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B1F3A]/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-[#0B1F3A] dark:text-white">
                TCS NQT PRO
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 font-medium">
                2026 Ready
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition flex items-center gap-1.5"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth"
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Login
                </Link>
                <Link
                  href="/auth?mode=register"
                  className="px-4 py-2 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 hover:bg-blue-800 text-white text-sm font-semibold transition"
                >
                  Start Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B1F3A] via-[#0E294D] to-[#113361] text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
              Practice Smart. Analyze Mistakes. Crack TCS NQT.
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Realistic TCS NQT Exam Simulator &amp; Preparation Platform
            </h1>
            <p className="text-lg text-slate-300 max-w-xl">
              Train with a full-screen 100-question computer-based test interface,
              1,100+ verified original practice questions, sandboxed Python/Java/C++
              coding compiler, automatic Mistake Book, and deep topic analytics.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={user ? "/mock-tests" : "/auth"}
                className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-950/50 transition flex items-center gap-2"
              >
                <MonitorPlay className="w-5 h-5" /> Launch Mock Exam
              </Link>
              <Link
                href={user ? "/practice" : "/auth?mode=register"}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition"
              >
                Explore 91 Topics
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 text-sm">
              <div>
                <div className="text-2xl font-bold text-white">1,100+</div>
                <div className="text-slate-300">Original Questions</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">100 Qs</div>
                <div className="text-slate-300">Configurable Mock</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">3 Langs</div>
                <div className="text-slate-300">Python, Java, C++</div>
              </div>
            </div>
          </div>

          {/* Exam Pattern Preview Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-bold text-lg">Configurable Mock Patterns</h2>
                <p className="text-xs text-blue-200">
                  Switch between 100-Q Pro Practice &amp; 2026 Foundation+Advanced Pattern
                </p>
              </div>
              <Clock className="w-5 h-5 text-blue-300" />
            </div>
            <div className="space-y-2.5 text-sm">
              {[
                ["Section 1: Numerical Ability", "20 Qs • 25 min", "Ninja Cutoff"],
                ["Section 2: Verbal Ability", "20–25 Qs • 26 min", "Ninja Cutoff"],
                ["Section 3: Reasoning Ability", "20 Qs • 25 min", "Ninja Cutoff"],
                ["Section 4: Advanced Quant & Logic", "16–20 Qs • 25 min", "Digital / Prime"],
                ["Section 5: Programming & Coding", "20 MCQs / 2 Problems", "Digital / Prime"],
              ].map(([sec, meta, role]) => (
                <div
                  key={sec}
                  className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-2.5"
                >
                  <div>
                    <div className="font-medium text-white">{sec}</div>
                    <div className="text-xs text-slate-300">{meta}</div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/25 text-blue-200 font-medium">
                    {role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-[#0B1F3A] dark:text-white">
            Built Like the Real TCS iON Examination Console
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Every feature is engineered to simulate real test pressure and eliminate weak areas.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: MonitorPlay,
              title: "Full-Screen CBT Simulator",
              desc: "Question palette (Green/Red/Purple/Grey), Mark for Review, auto-save, countdown timer, and strict no-backtrack option.",
            },
            {
              icon: Layers,
              title: "91-Topic Granular Practice",
              desc: "Practice 10, 20, 30, 50, or 100 questions across Easy, Medium, Hard, or Mixed difficulty with instant shortcuts.",
            },
            {
              icon: Code2,
              title: "Sandboxed Coding Playground",
              desc: "Monaco Editor supporting Python (default), Java, and C++ with sample & hidden test cases and pass percentage.",
            },
            {
              icon: BookmarkX,
              title: "Automatic Mistake Book",
              desc: "Every wrong answer is saved with your response, personal notes, difficulty flag, and one-click Recovery Mock generation.",
            },
            {
              icon: BarChart3,
              title: "Deep Performance Analytics",
              desc: "Interactive Recharts visualizations for subject accuracy, time management, score trends, and weak-topic detection.",
            },
            {
              icon: ShieldCheck,
              title: "Transparent Question Provenance",
              desc: "Clearly distinguishes Original TCS NQT-Style practice questions from public patterns, plus JSON/CSV admin import.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 bg-[#0B1F3A] text-white rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-300 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Ready to test immediately
            </div>
            <h3 className="text-2xl font-bold">
              Sign in or create your free candidate account
            </h3>
            <p className="text-sm text-slate-300">
              Demo Student: <code className="bg-white/10 px-1.5 py-0.5 rounded">student@tcsnqtpro.com</code> / <code className="bg-white/10 px-1.5 py-0.5 rounded">Student@123</code>
            </p>
          </div>
          <Link
            href={user ? "/dashboard" : "/auth"}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold whitespace-nowrap transition"
          >
            Enter Platform
          </Link>
        </div>
      </section>
    </div>
  );
}
