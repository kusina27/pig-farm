import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, pens, pigs, feedSettings, feedRecords, farmRecords } from "@/db/schema";
import { hashPassword } from "@/lib/auth";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export async function POST() {
  try {
    // users
    const existingUsers = await db.select().from(users);
    if (existingUsers.length === 0) {
      await db.insert(users).values([
        { username: "admin", passwordHash: hashPassword("admin123"), fullName: "Farm Administrator", role: "admin", active: true },
        { username: "manager", passwordHash: hashPassword("manager123"), fullName: "Farm Manager", role: "manager", active: true },
        { username: "worker", passwordHash: hashPassword("worker123"), fullName: "Farm Worker", role: "worker", active: true },
      ]);
    }
    // pens
    const existingPens = await db.select().from(pens);
    if (existingPens.length === 0) {
      const penData: { penCode: string; block: string; capacity: number; notes: string | null }[] = [];
      for (let i = 1; i <= 6; i++) penData.push({ penCode: `A${i}`, block: "Block A", capacity: 4, notes: i <= 2 ? "Grower pens" : null });
      for (let i = 1; i <= 4; i++) penData.push({ penCode: `B${i}`, block: "Block B", capacity: 3, notes: i === 1 ? "Boar pen" : null });
      for (let i = 1; i <= 4; i++) penData.push({ penCode: `M${i}`, block: "Maternity Wing", capacity: 5, notes: i <= 2 ? "Farrowing pens with piglets" : "Nursing sows" });
      await db.insert(pens).values(penData);
    }
    const penRows = await db.select().from(pens);
    const penId = (code: string) => penRows.find((p) => p.penCode === code)?.id ?? null;

    // pigs
    const existingPigs = await db.select().from(pigs);
    if (existingPigs.length === 0) {
      const seed: { pigTag: string; breed: string; category: string; sex: string; dob: string; weightKg: string; pen: string; notes: string }[] = [
        // 6 sows
        { pigTag: "SOW-001", breed: "Landrace", category: "Sow", sex: "Female", dob: "2022-03-14", weightKg: "185", pen: "M1", notes: "Breeding sow, 2nd parity" },
        { pigTag: "SOW-002", breed: "Landrace", category: "Sow", sex: "Female", dob: "2022-06-02", weightKg: "178", pen: "M1", notes: "Nursing 4 piglets" },
        { pigTag: "SOW-003", breed: "Duroc", category: "Sow", sex: "Female", dob: "2021-11-20", weightKg: "192", pen: "M2", notes: "Expecting farrow" },
        { pigTag: "SOW-004", breed: "Duroc", category: "Sow", sex: "Female", dob: "2022-01-09", weightKg: "180", pen: "M2", notes: "Good mothering" },
        { pigTag: "SOW-005", breed: "Landrace", category: "Sow", sex: "Female", dob: "2022-08-25", weightKg: "170", pen: "M3", notes: "Young sow" },
        { pigTag: "SOW-006", breed: "Landrace", category: "Sow", sex: "Female", dob: "2021-09-30", weightKg: "195", pen: "M4", notes: "Lead sow" },
        // 1 boar
        { pigTag: "BOAR-001", breed: "Duroc", category: "Boar", sex: "Male", dob: "2021-05-11", weightKg: "220", pen: "B1", notes: "Breeding boar" },
        // 14 piglets
        { pigTag: "PIG-001", breed: "Landrace", category: "Piglet", sex: "Female", dob: "2026-09-10", weightKg: "12", pen: "M1", notes: "Litter of SOW-002" },
        { pigTag: "PIG-002", breed: "Landrace", category: "Piglet", sex: "Male", dob: "2026-09-10", weightKg: "13", pen: "M1", notes: "Litter of SOW-002" },
        { pigTag: "PIG-003", breed: "Landrace", category: "Piglet", sex: "Female", dob: "2026-09-10", weightKg: "11.5", pen: "M1", notes: "Litter of SOW-002" },
        { pigTag: "PIG-004", breed: "Landrace", category: "Piglet", sex: "Male", dob: "2026-09-10", weightKg: "12.5", pen: "M1", notes: "Litter of SOW-002" },
        { pigTag: "PIG-005", breed: "Duroc", category: "Piglet", sex: "Male", dob: "2026-08-22", weightKg: "18", pen: "A1", notes: "Weaner" },
        { pigTag: "PIG-006", breed: "Duroc", category: "Piglet", sex: "Female", dob: "2026-08-22", weightKg: "17", pen: "A1", notes: "Weaner" },
        { pigTag: "PIG-007", breed: "Duroc", category: "Piglet", sex: "Male", dob: "2026-08-22", weightKg: "19", pen: "A1", notes: "Weaner" },
        { pigTag: "PIG-008", breed: "Landrace", category: "Piglet", sex: "Female", dob: "2026-08-15", weightKg: "21", pen: "A2", notes: "Weaner" },
        { pigTag: "PIG-009", breed: "Landrace", category: "Piglet", sex: "Male", dob: "2026-08-15", weightKg: "22", pen: "A2", notes: "Weaner" },
        { pigTag: "PIG-010", breed: "Duroc", category: "Piglet", sex: "Female", dob: "2026-07-30", weightKg: "28", pen: "A3", notes: "Grower" },
        { pigTag: "PIG-011", breed: "Duroc", category: "Piglet", sex: "Male", dob: "2026-07-30", weightKg: "30", pen: "A3", notes: "Grower" },
        { pigTag: "PIG-012", breed: "Landrace", category: "Piglet", sex: "Female", dob: "2026-07-18", weightKg: "34", pen: "A4", notes: "Grower" },
        { pigTag: "PIG-013", breed: "Landrace", category: "Piglet", sex: "Male", dob: "2026-07-18", weightKg: "35", pen: "A4", notes: "Grower" },
        { pigTag: "PIG-014", breed: "Duroc", category: "Piglet", sex: "Female", dob: "2026-09-01", weightKg: "15", pen: "M2", notes: "Young piglet" },
      ];
      await db.insert(pigs).values(seed.map((s) => ({
        pigTag: s.pigTag, breed: s.breed, category: s.category, sex: s.sex, dob: s.dob,
        weightKg: s.weightKg, penId: penId(s.pen), status: "active", notes: s.notes,
      })));
    }

    // feed settings
    const fs = await db.select().from(feedSettings);
    if (fs.length === 0) {
      await db.insert(feedSettings).values({ maturedDailyKg: "26", pigletsDailyKg: "6", minStockDays: 7 });
    }

    // feed records
    const fr = await db.select().from(feedRecords);
    if (fr.length === 0) {
      await db.insert(feedRecords).values([
        { date: daysAgo(10), kind: "purchase", category: "general", quantityKg: "500", costKes: "32500", supplier: "Nakuru Feeds Ltd", notes: "Sow & weaner meal - 10 bags", createdBy: "Farm Administrator" },
        { date: daysAgo(9), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(9), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(8), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(8), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(7), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(7), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(6), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(6), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(5), kind: "purchase", category: "general", quantityKg: "300", costKes: "19500", supplier: "Nakuru Feeds Ltd", notes: "Top-up stock", createdBy: "Farm Manager" },
        { date: daysAgo(5), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(5), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(4), kind: "consumption", category: "matured", quantityKg: "27", notes: "Slight increase - cold weather", createdBy: "Farm Worker" },
        { date: daysAgo(4), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Worker" },
        { date: daysAgo(3), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Worker" },
        { date: daysAgo(3), kind: "consumption", category: "piglets", quantityKg: "6.5", notes: "Extra for growers", createdBy: "Farm Worker" },
        { date: daysAgo(2), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(2), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(1), kind: "consumption", category: "matured", quantityKg: "26", notes: "Daily matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(1), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Daily piglet ration", createdBy: "Farm Manager" },
        { date: daysAgo(0), kind: "consumption", category: "matured", quantityKg: "26", notes: "Today matured ration", createdBy: "Farm Manager" },
        { date: daysAgo(0), kind: "consumption", category: "piglets", quantityKg: "6", notes: "Today piglet ration", createdBy: "Farm Manager" },
      ]);
    }

    const farmEx = await db.select().from(farmRecords);
    if (farmEx.length === 0) {
      await db.insert(farmRecords).values([
        { date: daysAgo(83), recordType: "birth", title: "4 piglets born - SOW-002", description: "SOW-002 farrowed 4 healthy piglets (2 male, 2 female). All suckling well.", pigTag: "SOW-002", quantity: "4", createdBy: "Farm Manager" },
        { date: daysAgo(30), recordType: "vaccination", title: "Iron injection - September litter", description: "Iron dextran given to PIG-001 to PIG-004. Dose 1ml each.", pigTag: "PIG-001", createdBy: "Farm Manager" },
        { date: daysAgo(20), recordType: "purchase", title: "Feed purchase - 10 bags", description: "Purchased 500kg sow & weaner meal from Nakuru Feeds Ltd.", quantity: "500", amountKes: "32500", createdBy: "Farm Administrator" },
        { date: daysAgo(12), recordType: "medication", title: "Deworming - Block A growers", description: "Dewormed PIG-005 to PIG-009 with piperazine in water.", createdBy: "Farm Manager" },
        { date: daysAgo(6), recordType: "activity", title: "Pen cleaning - Maternity Wing", description: "Deep cleaned M1-M4, replaced bedding, disinfected floors.", createdBy: "Farm Worker" },
        { date: daysAgo(3), recordType: "vaccination", title: "Erysipelas vaccine - sows", description: "Annual erysipelas booster for all 6 sows.", quantity: "6", createdBy: "Farm Manager" },
      ]);
    }

    return NextResponse.json({ ok: true, message: "Seeded" });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Seed failed." }, { status: 500 });
  }
}

export async function GET() {
  return POST();
}
