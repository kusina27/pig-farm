import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser, hashPassword } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin") return NextResponse.json({ error: "Only administrators." }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (body.fullName) update.fullName = body.fullName;
  if (body.role && ["admin", "manager", "worker"].includes(body.role)) update.role = body.role;
  if (body.active !== undefined) update.active = !!body.active;
  if (body.password) update.passwordHash = hashPassword(String(body.password));
  const rows = await db.update(users).set(update).where(eq(users.id, Number(id))).returning({ id: users.id, username: users.username, fullName: users.fullName, role: users.role, active: users.active });
  return NextResponse.json({ user: rows[0] });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin") return NextResponse.json({ error: "Only administrators." }, { status: 403 });
  const { id } = await params;
  if (Number(id) === u.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
  await db.delete(users).where(eq(users.id, Number(id)));
  return NextResponse.json({ ok: true });
}
