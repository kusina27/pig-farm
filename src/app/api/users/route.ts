import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getSessionUser, hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin") return NextResponse.json({ error: "Only administrators can view users." }, { status: 403 });
  const rows = await db.select({ id: users.id, username: users.username, fullName: users.fullName, role: users.role, active: users.active, createdAt: users.createdAt }).from(users).orderBy(asc(users.id));
  return NextResponse.json({ users: rows });
}

export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin") return NextResponse.json({ error: "Only administrators can create users." }, { status: 403 });
  try {
    const body = await req.json();
    const username = String(body.username ?? "").trim().toLowerCase();
    if (!username || !body.password || !body.fullName || !body.role) return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    if (!["admin", "manager", "worker"].includes(body.role)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    if (String(body.password).length < 4) return NextResponse.json({ error: "Password must be at least 4 characters." }, { status: 400 });
    const rows = await db.insert(users).values({
      username,
      passwordHash: hashPassword(String(body.password)),
      fullName: String(body.fullName),
      role: body.role,
      active: body.active !== false,
    }).returning({ id: users.id, username: users.username, fullName: users.fullName, role: users.role, active: users.active });
    return NextResponse.json({ user: rows[0] }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("unique") || msg.includes("duplicate")) return NextResponse.json({ error: "Username already exists." }, { status: 409 });
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }
}
