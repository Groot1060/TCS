import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, target_role } = await req.json();
  const db = await getDb();

  const nextName =
    typeof name === "string" && name.trim().length > 0 ? name.trim() : user.name;
  const nextTarget = ["Ninja", "Digital", "Prime"].includes(target_role)
    ? target_role
    : user.target_role;

  await db.run(
    "UPDATE users SET name = ?, target_role = ? WHERE id = ?",
    nextName,
    nextTarget,
    user.id
  );

  return NextResponse.json({
    user: { ...user, name: nextName, target_role: nextTarget },
  });
}
