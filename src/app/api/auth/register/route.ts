import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  hashPassword,
  signSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, targetRole } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const validTarget = ["Ninja", "Digital", "Prime"].includes(targetRole)
      ? targetRole
      : "Digital";

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(normalizedEmail);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const today = new Date().toISOString().slice(0, 10);

    const res = db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, target_role, streak_days, last_active_date)
         VALUES (?, ?, ?, 'student', ?, 1, ?)`
      )
      .run(String(name).trim(), normalizedEmail, passwordHash, validTarget, today);

    const userId = Number(res.lastInsertRowid);
    const token = await signSessionToken({
      userId,
      email: normalizedEmail,
      role: "student",
    });

    const response = NextResponse.json(
      {
        user: {
          id: userId,
          name: String(name).trim(),
          email: normalizedEmail,
          role: "student",
          target_role: validTarget,
          streak_days: 1,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Failed to register user." },
      { status: 500 }
    );
  }
}
