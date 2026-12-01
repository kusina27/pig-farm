"use client";
import { useMemo, useState } from "react";
import { Card, Btn, Field, inputCls, Badge, Bars } from "./ui";
import type { Pig } from "./Livestock";
import type { PenFull } from "./Housing";
import type { FeedRec } from "./Feeding";
import type { FarmRec } from "./Records";

export default function Reports({ pigs, pens, feed, farm }: { pigs: Pig[]; pens: PenFull[]; feed: FeedRec[]; farm: FarmRec[] }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const inRange = (d: string) => {
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  };

  const active = pigs.filter((p) => p.status === "active");
  const feedF = useMemo(() => feed.filter((r) => inRange(r.date)), [feed, from, to]); // eslint-disable-line
  const farmF = useMemo(() => farm.filter((r) => inRange(r.date)), [farm, from, to]); // eslint-disable-line

  const purchased = feedF.filter((r) => r.kind === "purchase").reduce((a, r) => a + Number(r.quantityKg), 0);
  const consumed = feedF.filter((r) => r.kind === "consumption").reduce((a, r) => a + Number(r.quantityKg), 0);

  const breedRows = ["Duroc", "Landrace"].map((b) => ({ label: b, value: active.filter((p) => p.breed === b).length }));
  const catRows = ["Piglet", "Matured Pig", "Sow", "Boar"].map((c) => ({ label: c, value: active.filter((p) => p.category === c).length }));

  function print() { window.print(); }

  function csv(name: string, rows: string[][]) {
    const text = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([text], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }

  const exportPigs = () => csv("pig-population.csv", [["Pig ID", "Breed", "Category", "Sex", "Pen", "Weight", "Status", "DOB"], ...active.map((p) => [p.pigTag, p.breed, p.category, p.sex, pens.find((x) => x.id === p.penId)?.penCode ?? "", p.weightKg ?? "", p.status, p.dob ?? ""])]);
  const exportFeed = () => csv("feed-report.csv", [["Date", "Type", "Group", "Qty kg", "Cost KSh", "Notes"], ...feedF.map((r) => [r.date, r.kind, r.category, r.quantityKg, r.costKes ?? "", r.notes ?? ""])]);
  const exportFarm = () => csv("farm-records.csv", [["Date", "Type", "Title", "Pig", "Qty", "Amount"], ...farmF.map((r) => [r.date, r.recordType, r.title, r.pigTag ?? "", r.quantity ?? "", r.amountKes ?? ""])]);

  return (
    <div className="space-y-4 print-full">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div><h2 className="text-xl font-extrabold text-slate-900">📊 Reports</h2><p className="text-sm text-slate-500">Filter by date, print, or download as Excel (CSV).</p></div>
        <div className="flex gap-2">
          <Btn variant="ghost" onClick={print}>🖨️ Print / PDF</Btn>
        </div>
      </div>

      <Card className="flex flex-wrap items-end gap-3 p-4 no-print">
        <Field label="From date"><input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label="To date"><input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
        {(from || to) && <Btn variant="ghost" onClick={() => { setFrom(""); setTo(""); }}>Clear</Btn>}
        {(from || to) && <Badge tone="green">Filtered {from || "…"} → {to || "…"}</Badge>}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between"><h3 className="font-extrabold">🐷 Current population — {active.length} pigs</h3><button onClick={exportPigs} className="no-print rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800 ring-1 ring-green-200">⬇ Excel</button></div>
          <Bars data={catRows} />
          <div className="mt-3"><Bars data={breedRows} color="#0284c7" /></div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Sold</p><p className="text-xl font-extrabold">{pigs.filter((p) => p.status === "sold").length}</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Deceased</p><p className="text-xl font-extrabold">{pigs.filter((p) => p.status === "deceased").length}</p></div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between"><h3 className="font-extrabold">🌾 Feed report {from || to ? "(filtered)" : ""}</h3><button onClick={exportFeed} className="no-print rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800 ring-1 ring-green-200">⬇ Excel</button></div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-blue-50 p-3"><p className="text-xs font-bold text-blue-700">BOUGHT</p><p className="text-xl font-extrabold">{purchased.toFixed(0)} kg</p></div>
            <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs font-bold text-amber-700">USED</p><p className="text-xl font-extrabold">{consumed.toFixed(0)} kg</p></div>
            <div className="rounded-xl bg-green-50 p-3"><p className="text-xs font-bold text-green-700">BALANCE</p><p className="text-xl font-extrabold">{(purchased - consumed).toFixed(0)} kg</p></div>
          </div>
          <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto scroll-thin text-sm">
            {feedF.slice(0, 60).map((r) => (
              <div key={r.id} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5"><span>{r.date} • {r.kind} • {r.category}</span><b>{Number(r.quantityKg).toFixed(1)} kg</b></div>
            ))}
            {feedF.length === 0 && <p className="text-sm text-slate-400">No feed records in this period.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-2 font-extrabold">🏠 Pen occupancy — {pens.filter((p) => p.occupied).length}/{pens.length} occupied</h3>
          <div className="max-h-64 space-y-1.5 overflow-y-auto scroll-thin text-sm">
            {pens.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5">
                <span className="font-bold">Pen {p.penCode} <span className="font-medium text-slate-500">({p.block})</span></span>
                <span className="text-xs font-bold text-slate-600">{p.occupied ? `🟢 ${p.occupiedCount} pigs: ${p.occupants.map((o) => o.pigTag).join(", ")}` : "⚪ Empty"}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between"><h3 className="font-extrabold">📝 Births, deaths, sales & purchases {from || to ? "(filtered)" : ""}</h3><button onClick={exportFarm} className="no-print rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800 ring-1 ring-green-200">⬇ Excel</button></div>
          <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            {[["birth", "Births", "bg-green-50"], ["death", "Deaths", "bg-red-50"], ["sale", "Sales", "bg-amber-50"], ["purchase", "Bought", "bg-blue-50"]].map(([t, label, cls]) => (
              <div key={t} className={`rounded-xl p-3 ${cls}`}><p className="text-xs font-bold text-slate-600">{label}</p><p className="text-xl font-extrabold">{farmF.filter((r) => r.recordType === t).length}</p></div>
            ))}
          </div>
          <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto scroll-thin text-sm">
            {farmF.slice(0, 80).map((r) => (
              <div key={r.id} className="rounded-lg bg-slate-50 px-3 py-1.5"><b>{r.date}</b> — {r.title} <span className="text-slate-400">({r.recordType})</span></div>
            ))}
            {farmF.length === 0 && <p className="text-sm text-slate-400">No records in this period.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
