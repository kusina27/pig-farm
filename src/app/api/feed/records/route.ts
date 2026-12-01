import { NextResponse } from "next/server";
import { db } from "@/db";
import { feedRecords } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(feedRecords).orderBy(desc(feedRecords.date), desc(feedRecords.id)).limit(500);
  return NextResponse.json({ records: rows });
}

export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    if (!body.date) return NextResponse.json({ error: "Date is required." }, { status: 400 });
    if (!["purchase", "consumption"].includes(body.kind)) return NextResponse.json({ error: "Type must be purchase or consumption." }, { status: 400 });
    const qty = Number(body.quantityKg);
    if (!(qty > 0)) return NextResponse.json({ error: "Quantity must be greater than 0." }, { status: 400 });
    const rows = await db.insert(feedRecords).values({
      date: body.date,
      kind: body.kind,
      category: body.category || "general",
      quantityKg: String(qty),
      costKes: body.costKes ? String(body.costKes) : null,
      supplier: body.supplier || null,
      notes: body.notes || null,
      createdBy: u.fullName,
    }).returning();
    return NextResponse.json({ record: rows[0] }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save feed record." }, { status: 500 });
  }
}
