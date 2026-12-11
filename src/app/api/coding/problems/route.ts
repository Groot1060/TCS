import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  const db = await getDb();

  const problems = await db.all(
    `SELECT id, slug, title, difficulty, topic, description,
            input_format, output_format, constraints,
            sample_input, sample_output,
            starter_python, starter_java, starter_cpp, solution_explanation
     FROM coding_problems
     ORDER BY CASE difficulty WHEN 'Easy' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END, id ASC`
  );

  const submissions = user
    ? await db.all(
        `SELECT cs.*, cp.title as problem_title
         FROM coding_submissions cs
         JOIN coding_problems cp ON cp.id = cs.problem_id
         WHERE cs.user_id = ?
         ORDER BY cs.created_at DESC
         LIMIT 30`,
        user.id
      )
    : [];

  return NextResponse.json({ problems, submissions });
}
