import { NextResponse } from "next/server";
import { db } from "@/db";
import { pigs } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(pigs).orderBy(desc(pigs.id));
  return NextResponse.json({ pigs: rows });
}

export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role === "worker") return NextResponse.json({ error: "Workers cannot register pigs." }, { status: 403 });
  try {
    const body = await req.json();
    const tag = String(body.pigTag ?? "").trim().toUpperCase();
    if (!tag) return NextResponse.json({ error: "Pig ID is required." }, { status: 400 });
    if (!body.breed || !["Duroc", "Landrace"].includes(body.breed)) return NextResponse.json({ error: "Breed must be Duroc or Landrace." }, { status: 400 });
    if (!body.category || !["Piglet", "Matured Pig", "Sow", "Boar"].includes(body.category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    if (!body.sex || !["Male", "Female"].includes(body.sex)) return NextResponse.json({ error: "Invalid sex." }, { status: 400 });
    const rows = await db.insert(pigs).values({
      pigTag: tag,
      breed: body.breed,
      category: body.category,
      sex: body.sex,
      dob: body.dob || null,
      weightKg: body.weightKg ? String(body.weightKg) : null,
      penId: body.penId ? Number(body.penId) : null,
      status: body.status || "active",
      notes: body.notes || null,
    }).returning();
    return NextResponse.json({ pig: rows[0] }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return NextResponse.json({ error: "That Pig ID already exists. Use a unique ID." }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to register pig." }, { status: 500 });
  }
}
