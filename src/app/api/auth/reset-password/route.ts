import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    // Step 1: Request a reset token
    if (body.action === "request") {
      const email = String(body.email || "").trim().toLowerCase();
      const user = db
        .prepare("SELECT id FROM users WHERE email = ?")
        .get(email) as { id: number } | undefined;

      if (!user) {
        return NextResponse.json(
          { error: "No account found with that email address." },
          { status: 404 }
        );
      }

      const token = crypto.randomBytes(16).toString("hex");
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      db.prepare(
        `INSERT INTO password_reset_tokens (user_id, token, expires_at)
         VALUES (?, ?, ?)`
      ).run(user.id, token, expiresAt);

      // In production, send via email provider. For local/demo, return token so reset flow is testable end-to-end.
      return NextResponse.json({
        message: "Password reset token generated. Valid for 30 minutes.",
        resetToken: token,
      });
    }

    // Step 2: Confirm reset with token & newPassword
    if (body.action === "confirm") {
      const { token, newPassword } = body;
      if (!token || !newPassword || String(newPassword).length < 6) {
        return NextResponse.json(
          { error: "Valid token and password (min 6 chars) are required." },
          { status: 400 }
        );
      }

      const row = db
        .prepare(
          `SELECT id, user_id, expires_at, used
           FROM password_reset_tokens WHERE token = ?`
        )
        .get(String(token)) as
        | { id: number; user_id: number; expires_at: string; used: number }
        | undefined;

      if (!row || row.used || new Date(row.expires_at) < new Date()) {
        return NextResponse.json(
          { error: "Invalid or expired reset token." },
          { status: 400 }
        );
      }

      const newHash = await hashPassword(String(newPassword));
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        newHash,
        row.user_id
      );
      db.prepare("UPDATE password_reset_tokens SET used = 1 WHERE id = ?").run(
        row.id
      );

      return NextResponse.json({
        message: "Password updated successfully. You can now log in.",
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Failed to process password reset." },
      { status: 500 }
    );
  }
}
