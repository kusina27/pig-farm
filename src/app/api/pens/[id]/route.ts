import { NextResponse } from "next/server";
import { db } from "@/db";
import { pens } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role === "worker") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (body.notes !== undefined) update.notes = body.notes || null;
  if (body.capacity !== undefined) update.capacity = Number(body.capacity) || 5;
  if (body.block) update.block = body.block;
  const rows = await db.update(pens).set(update).where(eq(pens.id, Number(id))).returning();
  return NextResponse.json({ pen: rows[0] });
}
