import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "tcs_nqt_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "tcs-nqt-pro-local-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "student" | "admin";
  target_role: "Ninja" | "Digital" | "Prime";
  streak_days: number;
  last_active_date: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: {
  userId: number;
  email: string;
  role: string;
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<{
  userId: number;
  email: string;
  role: string;
} | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId === "number" &&
      typeof payload.email === "string" &&
      typeof payload.role === "string"
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, name, email, role, target_role, streak_days, last_active_date
       FROM users WHERE id = ?`
    )
    .get(decoded.userId) as AuthUser | undefined;

  return row ?? null;
}

export function updateUserStreak(userId: number): void {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const user = db
    .prepare("SELECT streak_days, last_active_date FROM users WHERE id = ?")
    .get(userId) as
    | { streak_days: number; last_active_date: string | null }
    | undefined;

  if (!user) return;
  if (user.last_active_date === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak =
    user.last_active_date === yesterday ? user.streak_days + 1 : 1;

  db.prepare(
    "UPDATE users SET streak_days = ?, last_active_date = ? WHERE id = ?"
  ).run(nextStreak, today, userId);
}
