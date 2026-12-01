import { NextResponse } from "next/server";
import { db } from "@/db";
import { pens, pigs } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const penRows = await db.select().from(pens).orderBy(asc(pens.penCode));
  const pigRows = await db.select().from(pigs);
  const data = penRows.map((p) => {
    const assigned = pigRows.filter((g) => g.penId === p.id && g.status === "active");
    return { ...p, occupants: assigned, occupiedCount: assigned.length, occupied: assigned.length > 0 };
  });
  return NextResponse.json({ pens: data });
}

export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role !== "admin" && u.role !== "manager") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  try {
    const body = await req.json();
    const rows = await db.insert(pens).values({
      penCode: String(body.penCode).trim().toUpperCase(),
      block: body.block,
      capacity: Number(body.capacity) || 5,
      notes: body.notes || null,
    }).returning();
    return NextResponse.json({ pen: rows[0] }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("unique") || msg.includes("duplicate")) return NextResponse.json({ error: "Pen code already exists." }, { status: 409 });
    return NextResponse.json({ error: "Failed to create pen." }, { status: 500 });
  }
}
