import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSession, sessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, password } = body ?? {};
    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
    }
    const rows = await db.select().from(users).where(eq(users.username, String(username).trim().toLowerCase())).limit(1);
    if (rows.length === 0) return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    const u = rows[0];
    if (!u.active) return NextResponse.json({ error: "Account is disabled. Contact administrator." }, { status: 403 });
    if (!verifyPassword(String(password), u.passwordHash)) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }
    const token = await createSession(u.id);
    const res = NextResponse.json({ ok: true, user: { id: u.id, username: u.username, fullName: u.fullName, role: u.role } });
    res.headers.set("Set-Cookie", sessionCookie(token));
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
