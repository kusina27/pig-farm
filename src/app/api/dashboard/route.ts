import { NextResponse } from "next/server";
import { db } from "@/db";
import { pigs, pens, feedRecords, feedSettings, farmRecords } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [pigRows, penRows, feedRows, settingRows, farmRows] = await Promise.all([
    db.select().from(pigs),
    db.select().from(pens),
    db.select().from(feedRecords).orderBy(desc(feedRecords.date)).limit(500),
    db.select().from(feedSettings).limit(1),
    db.select().from(farmRecords).orderBy(desc(farmRecords.date)).limit(200),
  ]);

  const active = pigRows.filter((p) => p.status === "active");
  const piglets = active.filter((p) => p.category === "Piglet");
  const maturedOnly = active.filter((p) => p.category === "Matured Pig");
  const sows = active.filter((p) => p.category === "Sow");
  const boars = active.filter((p) => p.category === "Boar");
  // Farm definition: matured pigs = all adult animals (Matured Pig + Sows + Boars). Initial herd: 6 sows + 1 boar = 7 matured.
  const matured = [...maturedOnly, ...sows, ...boars];

  const breedCounts: Record<string, number> = {};
  active.forEach((p) => { breedCounts[p.breed] = (breedCounts[p.breed] || 0) + 1; });

  const settings = settingRows[0] ?? { maturedDailyKg: "26", pigletsDailyKg: "6", minStockDays: 7 };
  const maturedDaily = Number(settings.maturedDailyKg ?? 26);
  const pigletsDaily = Number(settings.pigletsDailyKg ?? 6);
  const daily = maturedDaily + pigletsDaily;

  let purchased = 0, consumed = 0;
  feedRows.forEach((r) => {
    const q = Number(r.quantityKg);
    if (r.kind === "purchase") purchased += q;
    else consumed += q;
  });
  const stock = purchased - consumed;
  const minDays = Number((settings as { minStockDays?: number }).minStockDays ?? 7);
  const minStock = daily * minDays;

  const occupiedPens = penRows.filter((pen) => pigRows.some((g) => g.penId === pen.id && g.status === "active")).length;

  // last 14 days feed consumption trend
  const trendMap: Record<string, number> = {};
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    trendMap[key] = 0;
  }
  feedRows.forEach((r) => {
    if (r.kind === "consumption" && r.date && trendMap[r.date] !== undefined) {
      trendMap[r.date] += Number(r.quantityKg);
    }
  });
  // include configured daily as baseline for today if no consumption recorded
  const trend = Object.entries(trendMap).map(([date, kg]) => ({ date: date.slice(5), full: date, kg: Math.round(kg * 100) / 100 }));

  const byCategory = [
    { name: "Piglets", value: piglets.length },
    { name: "Matured", value: maturedOnly.length },
    { name: "Sows", value: sows.length },
    { name: "Boars", value: boars.length },
  ];

  return NextResponse.json({
    livestock: { total: active.length, piglets: piglets.length, matured: matured.length, maturedOnly: maturedOnly.length, sows: sows.length, boars: boars.length, totalAll: pigRows.length, byBreed: breedCounts, byCategory },
    feed: { maturedDaily, pigletsDaily, daily, weekly: daily * 7, monthly: daily * 30, next30: daily * 30, stock, minStock, minDays, lowStock: stock < minStock, purchased, consumed },
    housing: { total: penRows.length, occupied: occupiedPens, available: penRows.length - occupiedPens },
    trend,
    recentFarm: farmRows.slice(0, 8),
  });
}
