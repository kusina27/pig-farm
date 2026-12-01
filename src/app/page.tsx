"use client";
import { useCallback, useEffect, useState } from "react";
import Dashboard, { type DashData } from "@/components/Dashboard";
import Livestock, { type Pig } from "@/components/Livestock";
import Feeding, { type FeedRec, type FeedSettings } from "@/components/Feeding";
import Housing, { type PenFull } from "@/components/Housing";
import Records, { type FarmRec } from "@/components/Records";
import Reports from "@/components/Reports";
import Users, { type AppUser } from "@/components/Users";
import Settings from "@/components/Settings";

type Me = { id: number; username: string; fullName: string; role: string };

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "📊", roles: ["admin", "manager", "worker"] },
  { id: "livestock", label: "Livestock", icon: "🐖", roles: ["admin", "manager", "worker"] },
  { id: "feeding", label: "Feeding", icon: "🌾", roles: ["admin", "manager", "worker"] },
  { id: "housing", label: "Housing & Pens", icon: "🏠", roles: ["admin", "manager", "worker"] },
  { id: "records", label: "Farm Records", icon: "📝", roles: ["admin", "manager", "worker"] },
  { id: "reports", label: "Reports", icon: "📈", roles: ["admin", "manager"] },
  { id: "users", label: "Users", icon: "👥", roles: ["admin"] },
  { id: "settings", label: "Settings", icon: "⚙️", roles: ["admin", "manager"] },
];

export default function Home() {
  const [me, setMe] = useState<Me | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [sidebar, setSidebar] = useState(false);

  const [dash, setDash] = useState<DashData | null>(null);
  const [pigs, setPigs] = useState<Pig[]>([]);
  const [pens, setPens] = useState<PenFull[]>([]);
  const [feed, setFeed] = useState<FeedRec[]>([]);
  const [feedSettings, setFeedSettings] = useState<FeedSettings | null>(null);
  const [farm, setFarm] = useState<FarmRec[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);

  // login form
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [logging, setLogging] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [d, pg, pn, fr, fs, fm] = await Promise.all([
        fetch("/api/dashboard").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/pigs").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/pens").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/feed/records").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/feed/settings").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/records").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (d) setDash(d);
      if (pg) setPigs(pg.pigs ?? []);
      if (pn) setPens(pn.pens ?? []);
      if (fr) setFeed(fr.records ?? []);
      if (fs) setFeedSettings(fs.settings ?? null);
      if (fm) setFarm(fm.records ?? []);
      // users only for admin
      const u = await fetch("/api/users").then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (u) setUsers(u.users ?? []);
    } catch { /* offline */ }
  }, []);

  useEffect(() => {
    (async () => {
      // ensure seed on first run, then check session
      try { await fetch("/api/seed", { method: "POST" }); } catch { /* ignore */ }
      const r = await fetch("/api/auth/me");
      const j = await r.json();
      setMe(j.user);
      setChecking(false);
      if (j.user) loadAll();
    })();
  }, [loadAll]);

  useEffect(() => {
    if (!me) return;
    loadAll();
    const t = setInterval(loadAll, 20000); // live-ish refresh for multi-user
    return () => clearInterval(t);
  }, [me, loadAll]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLogging(true); setLoginErr("");
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
    const j = await r.json();
    setLogging(false);
    if (!r.ok) { setLoginErr(j.error || "Login failed"); return; }
    setMe(j.user);
    loadAll();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    setDash(null);
  }

  const canSee = (id: string) => {
    const n = NAV.find((x) => x.id === id);
    return n && me && n.roles.includes(me.role);
  };
  const canEditLivestock = me?.role === "admin" || me?.role === "manager";
  const visibleNav = NAV.filter((n) => me && n.roles.includes(me.role));

  if (checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-green-950 px-4">
        <div className="text-center text-white">
          <div className="text-5xl">🐷</div>
          <p className="mt-3 font-bold">Loading Sunga Pig Farm…</p>
        </div>
      </main>
    );
  }

  if (!me) {
    return (
      <main className="grid min-h-screen place-items-center bg-gradient-to-br from-green-950 via-green-900 to-emerald-800 px-4 py-10">
        <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="bg-green-800 px-6 py-6 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-3xl">🐷</span>
              <div>
                <h1 className="text-xl font-extrabold leading-tight">Sunga Pig Farm</h1>
                <p className="text-xs text-green-200">Management System • Kenya 🇰🇪</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-green-100">21 pigs • 14 pens • 32 kg feed/day — sign in to continue.</p>
          </div>
          <form onSubmit={login} className="space-y-3 px-6 py-6">
            <label className="block"><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Username</span>
              <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. admin" required autoComplete="username" /></label>
            <label className="block"><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Password</span>
              <input type="password" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" /></label>
            {loginErr && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700">{loginErr}</p>}
            <button disabled={logging} className="w-full rounded-xl bg-green-700 py-3 text-sm font-extrabold text-white hover:bg-green-800 disabled:opacity-60">{logging ? "Signing in…" : "🔓 Sign in"}</button>
            <div className="rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-extrabold text-slate-700">Demo accounts</p>
              <p>👑 admin / admin123 — full access</p>
              <p>🧑‍🌾 manager / manager123 — farm operations</p>
              <p>👷 worker / worker123 — daily tasks</p>
            </div>
          </form>
        </div>
      </main>
    );
  }

  if (!canSee(tab)) setTab("dashboard");

  return (
    <div className="min-h-screen lg:flex">
      {/* mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-green-900 px-4 py-3 text-white lg:hidden">
        <button onClick={() => setSidebar(true)} className="rounded-xl bg-white/15 px-3 py-2 font-bold">☰ Menu</button>
        <span className="font-extrabold">🐷 Sunga Pig Farm</span>
        <button onClick={logout} className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold">Logout</button>
      </div>

      {/* sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-green-950 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebar ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-5 pb-4 pt-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-700 text-2xl">🐷</span>
            <div><p className="font-extrabold leading-tight">Sunga Farm</p><p className="text-[11px] text-green-300">Pig Management • KE</p></div>
          </div>
          <button className="lg:hidden rounded-lg bg-white/10 px-2.5 py-1.5" onClick={() => setSidebar(false)}>✕</button>
        </div>
        <div className="mx-4 rounded-2xl bg-white/10 p-3 text-xs">
          <p className="font-bold">{me.fullName}</p>
          <p className="text-green-300">@{me.username} • {me.role}</p>
        </div>
        <nav className="mt-3 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {visibleNav.map((n) => (
            <button key={n.id} onClick={() => { setTab(n.id); setSidebar(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition ${tab === n.id ? "bg-green-600 text-white shadow" : "text-green-100 hover:bg-white/10"}`}>
              <span className="text-lg">{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div className="p-4">
          <div className="rounded-2xl bg-green-900 p-3 text-xs text-green-200">🐖 {dash?.livestock.total ?? "…"} pigs • 🌾 {(dash?.feed.stock ?? 0).toFixed(0)} kg feed • 🏠 {dash?.housing.occupied ?? "…"}/{dash?.housing.total ?? "…"} pens</div>
          <button onClick={logout} className="mt-2 hidden w-full rounded-xl bg-white/10 py-2.5 text-sm font-bold hover:bg-white/20 lg:block">⏻ Logout</button>
        </div>
      </aside>
      {sidebar && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebar(false)} />}

      <main className="min-w-0 flex-1">
        <header className="no-print sticky top-0 z-20 hidden border-b border-slate-200/70 bg-white/85 backdrop-blur lg:block">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">{visibleNav.find((n) => n.id === tab)?.label}</h1>
              <p className="text-xs text-slate-500">Live shared database • auto-refreshes every 20s • {new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
            </div>
            <button onClick={() => loadAll()} className="rounded-xl bg-green-50 px-3.5 py-2 text-sm font-bold text-green-800 ring-1 ring-green-200 hover:bg-green-100">↻ Sync now</button>
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-3 py-4 sm:px-5 lg:px-6 lg:py-6">
          {tab === "dashboard" && <Dashboard data={dash} refresh={loadAll} />}
          {tab === "livestock" && <Livestock pigs={pigs} pens={pens.map((p) => ({ id: p.id, penCode: p.penCode, block: p.block }))} reload={loadAll} canEdit={canEditLivestock} canDelete={me.role === "admin"} />}
          {tab === "feeding" && <Feeding records={feed} settings={feedSettings} reload={loadAll} canEdit={me.role !== "worker" || true} />}
          {tab === "housing" && <Housing pens={pens} pigs={pigs} reload={loadAll} canEdit={canEditLivestock} />}
          {tab === "records" && <Records records={farm} reload={loadAll} canEdit={canEditLivestock || me.role === "worker"} />}
          {tab === "reports" && (me.role === "admin" || me.role === "manager" ? <Reports pigs={pigs} pens={pens} feed={feed} farm={farm} /> : <p>Not allowed.</p>)}
          {tab === "users" && (me.role === "admin" ? <Users users={users} reload={loadAll} /> : <p>Not allowed.</p>)}
          {tab === "settings" && (me.role !== "worker" ? <Settings feedSettings={feedSettings} user={me} reload={loadAll} /> : <p>Not allowed.</p>)}
          <footer className="mt-8 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">🐷 Sunga Pig Farm Management • Kenya • All records stored permanently in PostgreSQL • Works on phone, tablet & computer</footer>
        </div>
      </main>
    </div>
  );
}
