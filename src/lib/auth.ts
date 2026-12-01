import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { eq, lt } from "drizzle-orm";

const SESSION_COOKIE = "pfm_session";
const SESSION_DAYS = 7;

export function hashPassword(password: string): string {
  return createHash("sha256").update(`pfm:${password}:sunga`).digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function newToken(): string {
  return randomBytes(32).toString("hex");
}

export async function createSession(userId: number): Promise<string> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ token, userId, expiresAt });
  return token;
}

export async function getSessionUser() {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const rows = await db.select().from(sessions).where(eq(sessions.token, token)).limit(1);
    if (rows.length === 0) return null;
    const s = rows[0];
    if (new Date(s.expiresAt) < new Date()) {
      await db.delete(sessions).where(eq(sessions.token, token));
      return null;
    }
    const urows = await db.select().from(users).where(eq(users.id, s.userId)).limit(1);
    if (urows.length === 0) return null;
    const u = urows[0];
    if (!u.active) return null;
    return { id: u.id, username: u.username, fullName: u.fullName, role: u.role, active: u.active };
  } catch {
    return null;
  }
}

export async function destroySession() {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (token) await db.delete(sessions).where(eq(sessions.token, token));
  } catch { /* ignore */ }
}

export function sessionCookie(token: string) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 24 * 60 * 60}`;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function cleanupSessions() {
  try {
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  } catch { /* ignore */ }
}
