"use client";
import { useMemo, useState } from "react";
import { Card, Btn, Field, inputCls, Badge, Empty } from "./ui";

export type FeedRec = { id: number; date: string; kind: string; category: string; quantityKg: string; costKes: string | null; supplier: string | null; notes: string | null; createdBy: string | null };
export type FeedSettings = { id: number; maturedDailyKg: string; pigletsDailyKg: string; minStockDays: number };

export default function Feeding({ records, settings, reload, canEdit }: { records: FeedRec[]; settings: FeedSettings | null; reload: () => void; canEdit: boolean }) {
  const [showPurchase, setShowPurchase] = useState(false);
  const [showUse, setShowUse] = useState(false);
  const [p, setP] = useState({ date: new Date().toISOString().slice(0, 10), quantityKg: "", costKes: "", supplier: "", notes: "" });
  const [c, setC] = useState({ date: new Date().toISOString().slice(0, 10), matured: "", piglets: "", notes: "" });
  const [s, setS] = useState({ maturedDailyKg: "", pigletsDailyKg: "", minStockDays: "" });
  const [msg, setMsg] = useState("");

  const purchased = useMemo(() => records.filter((r) => r.kind === "purchase").reduce((a, r) => a + Number(r.quantityKg), 0), [records]);
  const consumed = useMemo(() => records.filter((r) => r.kind === "consumption").reduce((a, r) => a + Number(r.quantityKg), 0), [records]);
  const stock = purchased - consumed;
  const daily = settings ? Number(settings.maturedDailyKg) + Number(settings.pigletsDailyKg) : 32;

  function openSettings() {
    setS({ maturedDailyKg: settings?.maturedDailyKg ?? "26", pigletsDailyKg: settings?.pigletsDailyKg ?? "6", minStockDays: String(settings?.minStockDays ?? 7) });
  }
  // init settings form once
  useMemo(() => { if (settings && !s.maturedDailyKg) openSettings(); }, [settings]); // eslint-disable-line

  async function savePurchase(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/feed/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: p.date, kind: "purchase", category: "general", quantityKg: p.quantityKg, costKes: p.costKes || null, supplier: p.supplier || null, notes: p.notes || null }) });
    const j = await res.json();
    if (!res.ok) { setMsg(j.error || "Failed"); return; }
    setShowPurchase(false); setP({ date: new Date().toISOString().slice(0, 10), quantityKg: "", costKes: "", supplier: "", notes: "" }); setMsg(""); reload();
  }

  async function saveConsumption(e: React.FormEvent) {
    e.preventDefault();
    const m = Number(c.matured || 0), pg = Number(c.piglets || 0);
    if (!(m > 0 || pg > 0)) { setMsg("Enter at least one amount."); return; }
    for (const [cat, qty] of [["matured", m], ["piglets", pg]] as const) {
      if (qty > 0) {
        const res = await fetch("/api/feed/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: c.date, kind: "consumption", category: cat, quantityKg: qty, notes: c.notes || `Daily ${cat} ration` }) });
        if (!res.ok) { const j = await res.json(); setMsg(j.error || "Failed"); return; }
      }
    }
    setShowUse(false); setC({ date: new Date().toISOString().slice(0, 10), matured: "", piglets: "", notes: "" }); setMsg(""); reload();
  }

  async function quickToday() {
    if (!settings) return;
    for (const [cat, qty] of [["matured", Number(settings.maturedDailyKg)], ["piglets", Number(settings.pigletsDailyKg)]] as const) {
      await fetch("/api/feed/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: new Date().toISOString().slice(0, 10), kind: "consumption", category: cat, quantityKg: qty, notes: "Quick log — daily ration" }) });
    }
    reload();
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/feed/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ maturedDailyKg: s.maturedDailyKg, pigletsDailyKg: s.pigletsDailyKg, minStockDays: s.minStockDays }) });
    const j = await res.json();
    if (!res.ok) { setMsg(j.error || "Failed"); return; }
    setMsg(""); reload();
  }

  async function del(id: number) {
    if (!confirm("Delete this feed record?")) return;
    await fetch(`/api/feed/records/${id}`, { method: "DELETE" });
    reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">🌾 Feeding management</h2>
          <p className="text-sm text-slate-500">Daily use, purchases, stock and targets.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn variant="soft" onClick={quickToday}>⚡ Log today ({daily.toFixed(1)} kg)</Btn>
          <Btn variant="ghost" onClick={() => setShowUse(true)}>− Record use</Btn>
          <Btn onClick={() => setShowPurchase(true)}>＋ Buy feed</Btn>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4"><p className="text-xs font-bold uppercase text-slate-500">In store now</p><p className={`text-3xl font-extrabold ${stock < daily * (settings?.minStockDays ?? 7) ? "text-red-600" : "text-green-700"}`}>{stock.toFixed(1)} kg</p><p className="text-xs text-slate-500">Bought {purchased.toFixed(0)} • Used {consumed.toFixed(0)}</p></Card>
        <Card className="p-4"><p className="text-xs font-bold uppercase text-slate-500">Daily target</p><p className="text-3xl font-extrabold text-slate-900">{daily.toFixed(1)} kg</p><p className="text-xs text-slate-500">M {settings?.maturedDailyKg ?? "—"} + P {settings?.pigletsDailyKg ?? "—"}</p></Card>
        <Card className="p-4"><p className="text-xs font-bold uppercase text-slate-500">Weekly / Monthly</p><p className="text-3xl font-extrabold text-slate-900">{(daily * 7).toFixed(0)} <span className="text-sm font-medium text-slate-400">/ {(daily * 30).toFixed(0)} kg</span></p><p className="text-xs text-slate-500">Next 30 days ≈ {(daily * 30).toFixed(0)} kg</p></Card>
        <Card className="p-4"><p className="text-xs font-bold uppercase text-slate-500">Days of stock left</p><p className="text-3xl font-extrabold text-slate-900">{daily > 0 ? (stock / daily).toFixed(1) : "—"}</p><p className="text-xs text-slate-500">Alert below {settings?.minStockDays ?? 7} days</p></Card>
      </div>

      {canEdit && (
        <Card className="p-4">
          <h3 className="mb-3 font-extrabold text-slate-900">⚙️ Daily feed targets & low-stock alert</h3>
          <form onSubmit={saveSettings} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <Field label="Matured pigs (kg/day)"><input type="number" step="0.1" min="0" className={inputCls} value={s.maturedDailyKg} onChange={(e) => setS({ ...s, maturedDailyKg: e.target.value })} /></Field>
            <Field label="Piglets (kg/day)"><input type="number" step="0.1" min="0" className={inputCls} value={s.pigletsDailyKg} onChange={(e) => setS({ ...s, pigletsDailyKg: e.target.value })} /></Field>
            <Field label="Alert if below (days)"><input type="number" min="1" max="60" className={inputCls} value={s.minStockDays} onChange={(e) => setS({ ...s, minStockDays: e.target.value })} /></Field>
            <div className="flex items-end"><Btn type="submit" className="w-full">Save targets</Btn></div>
          </form>
          {msg && <p className="mt-2 text-sm font-bold text-red-600">{msg}</p>}
        </Card>
      )}

      {(showPurchase || showUse) && (
        <Card className="p-4">
          {showPurchase && (
            <form onSubmit={savePurchase} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <h3 className="font-extrabold text-slate-900 sm:col-span-3">＋ Record feed purchase</h3>
              <Field label="Date *"><input type="date" className={inputCls} value={p.date} onChange={(e) => setP({ ...p, date: e.target.value })} required /></Field>
              <Field label="Quantity (kg) *"><input type="number" step="0.1" min="0.1" className={inputCls} value={p.quantityKg} onChange={(e) => setP({ ...p, quantityKg: e.target.value })} required placeholder="e.g. 500" /></Field>
              <Field label="Cost (KSh)"><input type="number" step="1" min="0" className={inputCls} value={p.costKes} onChange={(e) => setP({ ...p, costKes: e.target.value })} placeholder="e.g. 32500" /></Field>
              <Field label="Supplier"><input className={inputCls} value={p.supplier} onChange={(e) => setP({ ...p, supplier: e.target.value })} placeholder="e.g. Nakuru Feeds" /></Field>
              <div className="sm:col-span-2"><Field label="Notes"><input className={inputCls} value={p.notes} onChange={(e) => setP({ ...p, notes: e.target.value })} placeholder="Bags, feed type…" /></Field></div>
              <div className="flex gap-2 sm:col-span-3"><Btn type="submit" className="flex-1">Save purchase</Btn><Btn variant="ghost" onClick={() => setShowPurchase(false)}>Cancel</Btn></div>
            </form>
          )}
          {showUse && (
            <form onSubmit={saveConsumption} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <h3 className="font-extrabold text-slate-900 sm:col-span-3">− Record daily consumption</h3>
              <Field label="Date *"><input type="date" className={inputCls} value={c.date} onChange={(e) => setC({ ...c, date: e.target.value })} required /></Field>
              <Field label={`Matured (kg) — target ${settings?.maturedDailyKg ?? "?"}`}><input type="number" step="0.1" min="0" className={inputCls} value={c.matured} onChange={(e) => setC({ ...c, matured: e.target.value })} placeholder={String(settings?.maturedDailyKg ?? "26")} /></Field>
              <Field label={`Piglets (kg) — target ${settings?.pigletsDailyKg ?? "?"}`}><input type="number" step="0.1" min="0" className={inputCls} value={c.piglets} onChange={(e) => setC({ ...c, piglets: e.target.value })} placeholder={String(settings?.pigletsDailyKg ?? "6")} /></Field>
              <div className="sm:col-span-3"><Field label="Notes"><input className={inputCls} value={c.notes} onChange={(e) => setC({ ...c, notes: e.target.value })} placeholder="Anything unusual…" /></Field></div>
              {msg && <p className="text-sm font-bold text-red-600 sm:col-span-3">{msg}</p>}
              <div className="flex gap-2 sm:col-span-3"><Btn type="submit" className="flex-1">Save consumption</Btn><Btn variant="ghost" onClick={() => setShowUse(false)}>Cancel</Btn></div>
            </form>
          )}
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <h3 className="font-extrabold text-slate-900">📋 Feed history ({records.length})</h3>
          <Badge tone="green">Stock {stock.toFixed(1)} kg</Badge>
        </div>
        {records.length === 0 ? <div className="p-4"><Empty title="No feed records yet" hint="Log today's consumption or a purchase to get started." /></div> : (
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Date</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Group</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Cost</th><th className="px-4 py-3">Notes</th>{canEdit && <th className="px-4 py-3"></th>}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-green-50/40">
                    <td className="px-4 py-2.5 font-semibold">{r.date}</td>
                    <td className="px-4 py-2.5"><Badge tone={r.kind === "purchase" ? "blue" : "amber"}>{r.kind}</Badge></td>
                    <td className="px-4 py-2.5">{r.category}</td>
                    <td className="px-4 py-2.5 font-extrabold">{Number(r.quantityKg).toFixed(1)} kg</td>
                    <td className="px-4 py-2.5">{r.costKes ? `KSh ${Number(r.costKes).toLocaleString()}` : "—"}</td>
                    <td className="max-w-[220px] truncate px-4 py-2.5 text-slate-500">{r.supplier ? `${r.supplier} — ` : ""}{r.notes ?? "—"}</td>
                    {canEdit && <td className="px-4 py-2.5"><button onClick={() => del(r.id)} className="rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-100">Delete</button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
