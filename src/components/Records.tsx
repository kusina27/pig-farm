"use client";
import { useMemo, useState } from "react";
import { Card, Btn, Field, inputCls, Modal, Badge, Empty } from "./ui";

export type FarmRec = { id: number; date: string; recordType: string; title: string; description: string | null; pigTag: string | null; quantity: string | null; amountKes: string | null; createdBy: string | null };

export const RECORD_TYPES = [
  { v: "purchase", label: "🐖 Pig purchase", icon: "🐖" },
  { v: "sale", label: "💰 Pig sale", icon: "💰" },
  { v: "birth", label: "🐽 Birth", icon: "🐽" },
  { v: "death", label: "⚰️ Death", icon: "⚰️" },
  { v: "feed_purchase", label: "🌾 Feed purchase", icon: "🌾" },
  { v: "feed_consumption", label: "🥣 Feed use", icon: "🥣" },
  { v: "vaccination", label: "💉 Vaccination", icon: "💉" },
  { v: "medication", label: "💊 Treatment", icon: "💊" },
  { v: "activity", label: "📝 General activity", icon: "📝" },
];

export default function Records({ records, reload, canEdit }: { records: FarmRec[]; reload: () => void; canEdit: boolean }) {
  const [q, setQ] = useState("");
  const [fType, setFType] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FarmRec | null>(null);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), recordType: "activity", title: "", description: "", pigTag: "", quantity: "", amountKes: "" });
  const [err, setErr] = useState("");

  const filtered = useMemo(() => records.filter((r) => {
    if (fType && r.recordType !== fType) return false;
    if (q && !`${r.title} ${r.description ?? ""} ${r.pigTag ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [records, q, fType]);

  function openNew() {
    setEditing(null);
    setForm({ date: new Date().toISOString().slice(0, 10), recordType: "activity", title: "", description: "", pigTag: "", quantity: "", amountKes: "" });
    setErr(""); setOpen(true);
  }
  function openEdit(r: FarmRec) {
    setEditing(r);
    setForm({ date: r.date, recordType: r.recordType, title: r.title, description: r.description ?? "", pigTag: r.pigTag ?? "", quantity: r.quantity ?? "", amountKes: r.amountKes ?? "" });
    setErr(""); setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const url = editing ? `/api/records/${editing.id}` : "/api/records";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const j = await res.json();
    if (!res.ok) { setErr(j.error || "Save failed"); return; }
    setOpen(false); reload();
  }
  async function del(id: number) {
    if (!confirm("Delete this record?")) return;
    await fetch(`/api/records/${id}`, { method: "DELETE" });
    reload();
  }

  const icon = (t: string) => RECORD_TYPES.find((x) => x.v === t)?.icon ?? "📝";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-slate-900">📝 Farm records</h2><p className="text-sm text-slate-500">Purchases, sales, births, deaths, health & daily activities.</p></div>
        {canEdit && <Btn onClick={openNew}>＋ New record</Btn>}
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFType("")} className={`rounded-full px-3 py-1.5 text-xs font-bold ${!fType ? "bg-green-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>All ({records.length})</button>
        {RECORD_TYPES.map((t) => {
          const n = records.filter((r) => r.recordType === t.v).length;
          if (n === 0) return null;
          return <button key={t.v} onClick={() => setFType(fType === t.v ? "" : t.v)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${fType === t.v ? "bg-green-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{t.label} ({n})</button>;
        })}
      </div>

      <Card className="p-3">
        <input className={inputCls} placeholder="🔍 Search records…" value={q} onChange={(e) => setQ(e.target.value)} />
      </Card>

      {filtered.length === 0 ? <Empty title="No records found" hint="Add births, sales, vaccinations, treatments and daily jobs here." /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl">{icon(r.recordType)}</span>
                  <div>
                    <p className="font-extrabold text-slate-900">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.date} {r.createdBy ? `• by ${r.createdBy}` : ""}</p>
                  </div>
                </div>
                <Badge tone={r.recordType === "death" ? "red" : r.recordType === "sale" ? "amber" : r.recordType === "birth" ? "green" : "slate"}>{r.recordType.replace(/_/g, " ")}</Badge>
              </div>
              {r.description && <p className="mt-2 text-sm text-slate-600">{r.description}</p>}
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
                {r.pigTag && <span className="rounded-lg bg-slate-100 px-2 py-1">🐷 {r.pigTag}</span>}
                {r.quantity && <span className="rounded-lg bg-slate-100 px-2 py-1">Qty: {r.quantity}</span>}
                {r.amountKes && <span className="rounded-lg bg-slate-100 px-2 py-1">KSh {Number(r.amountKes).toLocaleString()}</span>}
              </div>
              {canEdit && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => openEdit(r)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200">Edit</button>
                  <button onClick={() => del(r.id)} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100">Delete</button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit record" : "New farm record"} wide>
        <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Date *"><input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></Field>
          <Field label="Type *"><select className={inputCls} value={form.recordType} onChange={(e) => setForm({ ...form, recordType: e.target.value })}>{RECORD_TYPES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}</select></Field>
          <div className="sm:col-span-2"><Field label="Title *"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. 4 piglets born — SOW-001" /></Field></div>
          <div className="sm:col-span-2"><Field label="Description"><textarea className={inputCls} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Details, doses, vet name, observations…" /></Field></div>
          <Field label="Pig ID (optional)"><input className={inputCls} value={form.pigTag} onChange={(e) => setForm({ ...form, pigTag: e.target.value.toUpperCase() })} placeholder="e.g. SOW-001" /></Field>
          <Field label="Quantity (optional)"><input type="number" step="0.01" className={inputCls} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Field label="Amount KSh (optional)"><input type="number" step="1" min="0" className={inputCls} value={form.amountKes} onChange={(e) => setForm({ ...form, amountKes: e.target.value })} placeholder="e.g. 15000" /></Field></div>
          {err && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700 sm:col-span-2">{err}</p>}
          <div className="flex gap-2 sm:col-span-2"><Btn type="submit" className="flex-1">{editing ? "Save changes" : "Save record"}</Btn><Btn variant="ghost" onClick={() => setOpen(false)}>Cancel</Btn></div>
        </form>
      </Modal>
    </div>
  );
}
