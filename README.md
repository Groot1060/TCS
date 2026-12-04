# TCS NQT PRO — Exam Simulator & Preparation Platform

**Practice Smart. Analyze Mistakes. Crack TCS NQT.**

## Key Features
- **100-Question Configurable Full Mock Simulator**: 5 sections (Numerical Ability, Verbal Ability, Reasoning Ability, Advanced Quant & Logical, Programming & Coding) + 2026 Official-Style Pattern preset + Custom Paper Configurator.
- **Full-Screen CBT Exam Console**: Question palette (Green / Red / Purple / Grey / Answered & Review), countdown timer, auto-save, accidental refresh guard, on-screen calculator & rough scratchpad, and auto-submit.
- **1,000+ Structured Question Bank**: Original TCS NQT-style questions across 5 subjects and 91 syllabus topics, with verified answer keys, step-by-step explanations, shortcuts, and transparent provenance labels.
- **Topic-Wise Practice**: Choose 10, 20, 30, 50, or 100 questions and Easy, Medium, Hard, or Mixed difficulty.
- **Sandboxed Coding Playground**: Monaco Editor with Python (default), Java, and C++, sample & hidden test cases, pass percentage, and submission history.
- **Mistake Book**: Automatic tracking of wrong answers, personal notes, difficulty flags, mastery toggle, and Mistake Recovery Mock generation.
- **Performance Analytics & Admin Panel**: Interactive Recharts analytics, single/bulk JSON & CSV question import, and usage statistics.

## Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The SQLite database (`data/tcs-nqt-pro.db`) is automatically initialized and seeded on first request.

### Demo Accounts
- **Student**: `student@tcsnqtpro.com` / `Student@123`
- **Admin**: `admin@tcsnqtpro.com` / `Admin@123`

## Deployment (Vercel + Supabase)
1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Configure environment variables (`JWT_SECRET`, `JUDGE0_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, etc.) in Vercel.
3. Deploy via `vercel --prod` or connect your Git repository to Vercel.
