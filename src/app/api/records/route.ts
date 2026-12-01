import { NextResponse } from "next/server";
import { db } from "@/db";
import { farmRecords } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const TYPES = ["purchase", "sale", "birth", "death", "feed_purchase", "feed_consumption", "vaccination", "medication", "activity"];

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(farmRecords).orderBy(desc(farmRecords.date), desc(farmRecords.id)).limit(1000);
  return NextResponse.json({ records: rows });
}

export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    if (!body.date) return NextResponse.json({ error: "Date is required." }, { status: 400 });
    if (!body.title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
    if (!TYPES.includes(body.recordType)) return NextResponse.json({ error: "Invalid record type." }, { status: 400 });
    const rows = await db.insert(farmRecords).values({
      date: body.date,
      recordType: body.recordType,
      title: String(body.title).slice(0, 200),
      description: body.description || null,
      pigTag: body.pigTag || null,
      quantity: body.quantity ? String(body.quantity) : null,
      amountKes: body.amountKes ? String(body.amountKes) : null,
      createdBy: u.fullName,
    }).returning();
    return NextResponse.json({ record: rows[0] }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save record." }, { status: 500 });
  }
}
