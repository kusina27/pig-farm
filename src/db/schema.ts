import { pgTable, serial, text, varchar, integer, numeric, date, timestamp, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: varchar("full_name", { length: 100 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("worker"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pens = pgTable("pens", {
  id: serial("id").primaryKey(),
  penCode: varchar("pen_code", { length: 10 }).notNull().unique(),
  block: varchar("block", { length: 30 }).notNull(),
  capacity: integer("capacity").notNull().default(5),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pigs = pgTable("pigs", {
  id: serial("id").primaryKey(),
  pigTag: varchar("pig_tag", { length: 20 }).notNull().unique(),
  breed: varchar("breed", { length: 20 }).notNull(),
  category: varchar("category", { length: 30 }).notNull(),
  sex: varchar("sex", { length: 10 }).notNull(),
  dob: date("dob"),
  weightKg: numeric("weight_kg", { precision: 8, scale: 2 }),
  penId: integer("pen_id"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const feedSettings = pgTable("feed_settings", {
  id: serial("id").primaryKey(),
  maturedDailyKg: numeric("matured_daily_kg", { precision: 10, scale: 2 }).notNull().default("26"),
  pigletsDailyKg: numeric("piglets_daily_kg", { precision: 10, scale: 2 }).notNull().default("6"),
  minStockDays: integer("min_stock_days").notNull().default(7),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const feedRecords = pgTable("feed_records", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  kind: varchar("kind", { length: 20 }).notNull(),
  category: varchar("category", { length: 30 }).notNull().default("general"),
  quantityKg: numeric("quantity_kg", { precision: 10, scale: 2 }).notNull(),
  costKes: numeric("cost_kes", { precision: 12, scale: 2 }),
  supplier: varchar("supplier", { length: 120 }),
  notes: text("notes"),
  createdBy: varchar("created_by", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const farmRecords = pgTable("farm_records", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  recordType: varchar("record_type", { length: 40 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  pigTag: varchar("pig_tag", { length: 20 }),
  quantity: numeric("quantity", { precision: 10, scale: 2 }),
  amountKes: numeric("amount_kes", { precision: 12, scale: 2 }),
  createdBy: varchar("created_by", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("sessions", {
  token: varchar("token", { length: 128 }).primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
