import { NextResponse } from "next/server";
import { db } from "@/db";
import { farmRecords } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role === "worker") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (body.date) update.date = body.date;
  if (body.recordType) update.recordType = body.recordType;
  if (body.title) update.title = body.title;
  if (body.description !== undefined) update.description = body.description || null;
  if (body.pigTag !== undefined) update.pigTag = body.pigTag || null;
  if (body.quantity !== undefined) update.quantity = body.quantity ? String(body.quantity) : null;
  if (body.amountKes !== undefined) update.amountKes = body.amountKes ? String(body.amountKes) : null;
  const rows = await db.update(farmRecords).set(update).where(eq(farmRecords.id, Number(id))).returning();
  return NextResponse.json({ record: rows[0] });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin" && u.role !== "manager") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const { id } = await params;
  await db.delete(farmRecords).where(eq(farmRecords.id, Number(id)));
  return NextResponse.json({ ok: true });
}
