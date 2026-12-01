import { NextResponse } from "next/server";
import { db } from "@/db";
import { feedSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(feedSettings).limit(1);
  if (rows.length === 0) {
    const ins = await db.insert(feedSettings).values({ maturedDailyKg: "26", pigletsDailyKg: "6", minStockDays: 7 }).returning();
    return NextResponse.json({ settings: ins[0] });
  }
  return NextResponse.json({ settings: rows[0] });
}

export async function PUT(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (u.role === "worker") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const body = await req.json();
  const matured = Number(body.maturedDailyKg);
  const piglets = Number(body.pigletsDailyKg);
  const minDays = Number(body.minStockDays);
  if (!(matured >= 0) || !(piglets >= 0)) return NextResponse.json({ error: "Feed amounts must be valid numbers." }, { status: 400 });
  const rows = await db.select().from(feedSettings).limit(1);
  if (rows.length === 0) {
    const ins = await db.insert(feedSettings).values({ maturedDailyKg: String(matured), pigletsDailyKg: String(piglets), minStockDays: minDays || 7 }).returning();
    return NextResponse.json({ settings: ins[0] });
  }
  const upd = await db.update(feedSettings).set({ maturedDailyKg: String(matured), pigletsDailyKg: String(piglets), minStockDays: minDays || 7, updatedAt: new Date() }).where(eq(feedSettings.id, rows[0].id)).returning();
  return NextResponse.json({ settings: upd[0] });
}
