"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MonitorPlay,
  BookOpenCheck,
  Code2,
  BookmarkX,
  BarChart3,
  Database,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Flame,
  GraduationCap,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "./AuthProvider";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mock-tests", label: "Full Mock Tests", icon: MonitorPlay },
  { href: "/practice", label: "Topic Practice", icon: BookOpenCheck },
  { href: "/coding", label: "Coding Sandbox", icon: Code2 },
  { href: "/mistakes", label: "Mistake Book", icon: BookmarkX },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/question-bank", label: "Question Bank", icon: Database },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems =
    user?.role === "admin"
      ? [...NAV_ITEMS, { href: "/admin", label: "Admin Panel", icon: ShieldCheck }]
      : NAV_ITEMS;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#060b16]">
      {/* Mobile Topbar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0B1F3A] text-white border-b border-slate-800 sticky top-0 z-40">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
          <GraduationCap className="w-6 h-6 text-blue-400" />
          <span>TCS NQT PRO</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-white/10 transition"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg hover:bg-white/10 transition"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "fixed inset-0 z-50 flex" : "hidden"
        } lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1F3A] text-slate-100 border-r border-slate-800`}
      >
        <div className="flex flex-col h-full w-64 bg-[#0B1F3A]">
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-900/50">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold tracking-tight text-white leading-none">
                  TCS NQT PRO
                </div>
                <div className="text-[11px] text-blue-300 mt-1">
                  Exam Simulator
                </div>
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-950/40"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-3">
            {user ? (
              <>
                <div className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {user.name}
                    </div>
                    <div className="text-xs text-blue-300 flex items-center gap-1.5 mt-0.5">
                      <span>Target: {user.target_role}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <Flame className="w-3 h-3" /> {user.streak_days}d
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleTheme}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium transition"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="w-3.5 h-3.5" /> Light
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" /> Dark
                      </>
                    )}
                  </button>
                  <button
                    onClick={logout}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-200 text-xs font-medium transition"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Logout
                  </button>
                </div>
              </>
            ) : (
              <Link
                href="/auth"
                className="block w-full text-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
        {mobileOpen && (
          <div
            className="flex-1 bg-black/50 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 min-h-screen">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
