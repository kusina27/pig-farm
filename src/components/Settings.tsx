"use client";
import { useState } from "react";
import { Card, Btn, Field, inputCls, Badge } from "./ui";
import type { FeedSettings } from "./Feeding";

export default function Settings({ feedSettings, user, reload }: { feedSettings: FeedSettings | null; user: { username: string; fullName: string; role: string }; reload: () => void }) {
  const [s, setS] = useState({ maturedDailyKg: feedSettings?.maturedDailyKg ?? "26", pigletsDailyKg: feedSettings?.pigletsDailyKg ?? "6", minStockDays: String(feedSettings?.minStockDays ?? 7) });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState("");
  const [seeding, setSeeding] = useState(false);

  async function saveFeed(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/feed/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    if (!res.ok) { setMsg("Failed to save feed settings."); return; }
    setMsg("✅ Feed settings saved.");
    reload();
  }

  async function reseed() {
    if (!confirm("Reload the farm's starter data? Existing data is kept — only missing items are added.")) return;
    setSeeding(true);
    await fetch("/api/seed", { method: "POST" });
    setSeeding(false);
    setMsg("✅ Starter data checked / reloaded.");
    reload();
  }

  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-extrabold text-slate-900">⚙️ Settings</h2><p className="text-sm text-slate-500">Farm defaults, data tools and your account.</p></div>

      <Card className="p-5">
        <h3 className="font-extrabold">👤 My account</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold">{user.fullName}</span>
          <Badge tone="green">@{user.username}</Badge>
          <Badge tone="slate">{user.role}</Badge>
        </div>
        <p className="mt-2 text-xs text-slate-500">To change your password, ask an administrator to reset it in User Management.</p>
      </Card>

      <Card className="p-5">
        <h3 className="font-extrabold">🌾 Default daily feed (Kenya — 21 pigs)</h3>
        <p className="mb-3 text-sm text-slate-500">Used on the dashboard and as quick-log defaults. Change anytime feeding changes.</p>
        <form onSubmit={saveFeed} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Field label="Matured pigs kg/day"><input type="number" step="0.1" min="0" className={inputCls} value={s.maturedDailyKg} onChange={(e) => setS({ ...s, maturedDailyKg: e.target.value })} /></Field>
          <Field label="Piglets kg/day"><input type="number" step="0.1" min="0" className={inputCls} value={s.pigletsDailyKg} onChange={(e) => setS({ ...s, pigletsDailyKg: e.target.value })} /></Field>
          <Field label="Low-stock alert (days)"><input type="number" min="1" max="60" className={inputCls} value={s.minStockDays} onChange={(e) => setS({ ...s, minStockDays: e.target.value })} /></Field>
          <div className="flex items-end"><Btn type="submit" className="w-full">Save</Btn></div>
        </form>
      </Card>

      <Card className="p-5">
        <h3 className="font-extrabold">� farm information</h3>
        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3">📍 <b>Location:</b> Kenya — commercial pig farm<br />🐷 <b>Herd:</b> 21 pigs (14 piglets, 7 matured: 6 sows + 1 boar)<br />🧬 <b>Breeds:</b> Duroc, Landrace</div>
          <div className="rounded-xl bg-slate-50 p-3">🏠 <b>Housing:</b> 14 pens — Block A (A1–A6), Block B (B1–B4), Maternity (M1–M4)<br />🌾 <b>Feed:</b> 32 kg/day (26 matured + 6 piglets)<br />💾 <b>Storage:</b> PostgreSQL cloud database — shared live by all users</div>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-extrabold">🧰 Data tools</h3>
        <p className="mb-3 text-sm text-slate-500">If the dashboard ever looks empty, reload the starter herd, pens and feed history.</p>
        <Btn variant="ghost" onClick={reseed} disabled={seeding}>{seeding ? "Loading…" : "↻ Reload starter farm data"}</Btn>
        {msg && <p className="mt-2 text-sm font-bold text-green-700">{msg}</p>}
      </Card>
    </div>
  );
}
