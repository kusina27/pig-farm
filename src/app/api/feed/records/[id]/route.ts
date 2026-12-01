import { NextResponse } from "next/server";
import { db } from "@/db";
import { feedRecords } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin" && u.role !== "manager") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const { id } = await params;
  await db.delete(feedRecords).where(eq(feedRecords.id, Number(id)));
  return NextResponse.json({ ok: true });
}
