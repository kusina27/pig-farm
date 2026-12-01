import { NextResponse } from "next/server";
import { db } from "@/db";
import { pigs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role === "worker") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const { id } = await params;
  try {
    const body = await req.json();
    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (body.pigTag) update.pigTag = String(body.pigTag).trim().toUpperCase();
    if (body.breed) update.breed = body.breed;
    if (body.category) update.category = body.category;
    if (body.sex) update.sex = body.sex;
    if (body.dob !== undefined) update.dob = body.dob || null;
    if (body.weightKg !== undefined) update.weightKg = body.weightKg ? String(body.weightKg) : null;
    if (body.penId !== undefined) update.penId = body.penId ? Number(body.penId) : null;
    if (body.status) update.status = body.status;
    if (body.notes !== undefined) update.notes = body.notes || null;
    const rows = await db.update(pigs).set(update).where(eq(pigs.id, Number(id))).returning();
    if (!rows[0]) return NextResponse.json({ error: "Pig not found." }, { status: 404 });
    return NextResponse.json({ pig: rows[0] });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return NextResponse.json({ error: "That Pig ID already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin") return NextResponse.json({ error: "Only administrators can delete pigs." }, { status: 403 });
  const { id } = await params;
  await db.delete(pigs).where(eq(pigs.id, Number(id)));
  return NextResponse.json({ ok: true });
}
