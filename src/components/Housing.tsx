"use client";
import { useState } from "react";
import { Card, Btn, Field, inputCls, Badge, Modal } from "./ui";
import type { Pig } from "./Livestock";

export type PenFull = { id: number; penCode: string; block: string; capacity: number; notes: string | null; occupants: Pig[]; occupiedCount: number; occupied: boolean };

export default function Housing({ pens, pigs, reload, canEdit }: { pens: PenFull[]; pigs: Pig[]; reload: () => void; canEdit: boolean }) {
  const [editing, setEditing] = useState<PenFull | null>(null);
  const [notes, setNotes] = useState("");
  const [capacity, setCapacity] = useState("");
  const [movePig, setMovePig] = useState("");

  const groups = ["Block A", "Block B", "Maternity Wing"];

  function openEdit(pen: PenFull) {
    setEditing(pen); setNotes(pen.notes ?? ""); setCapacity(String(pen.capacity)); setMovePig("");
  }

  async function save() {
    if (!editing) return;
    const res = await fetch(`/api/pens/${editing.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notes, capacity: Number(capacity) || 5 }) });
    if (!res.ok) { alert("Save failed"); return; }
    setEditing(null); reload();
  }

  async function addPigToPen() {
    if (!editing || !movePig) return;
    const pig = pigs.find((p) => String(p.id) === movePig);
    if (!pig) return;
    const res = await fetch(`/api/pigs/${pig.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ penId: editing.id }) });
    if (!res.ok) { alert("Move failed"); return; }
    setMovePig(""); reload();
    // refresh editing occupants locally
    const fresh = await fetch("/api/pens").then((r) => r.json());
    const found = fresh.pens?.find((x: PenFull) => x.id === editing.id);
    if (found) setEditing(found);
  }

  async function removeFromPen(pigId: number) {
    const res = await fetch(`/api/pigs/${pigId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ penId: null }) });
    if (!res.ok) { alert("Failed"); return; }
    reload();
    const fresh = await fetch("/api/pens").then((r) => r.json());
    if (editing) {
      const found = fresh.pens?.find((x: PenFull) => x.id === editing.id);
      if (found) setEditing(found);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">🏠 Housing & pens — {pens.length} pens</h2>
        <p className="text-sm text-slate-500">Tap a pen to see pigs, add notes, or move pigs. Green = occupied, grey = available.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center"><p className="text-2xl font-extrabold text-slate-900">{pens.length}</p><p className="text-xs font-bold uppercase text-slate-500">Total pens</p></Card>
        <Card className="p-4 text-center"><p className="text-2xl font-extrabold text-green-700">{pens.filter((p) => p.occupied).length}</p><p className="text-xs font-bold uppercase text-slate-500">Occupied</p></Card>
        <Card className="p-4 text-center"><p className="text-2xl font-extrabold text-slate-400">{pens.filter((p) => !p.occupied).length}</p><p className="text-xs font-bold uppercase text-slate-500">Available</p></Card>
      </div>

      {groups.map((g) => {
        const list = pens.filter((p) => p.block === g);
        if (list.length === 0) return null;
        return (
          <section key={g}>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800">📍 {g} <span className="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">{list.length} pens</span></h3>
              <span className="text-xs text-slate-500">{list.filter((p) => p.occupied).length} occupied • {list.filter((p) => !p.occupied).length} free</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((pen) => (
                <button key={pen.id} onClick={() => openEdit(pen)} className={`rounded-2xl p-4 text-left shadow-sm ring-1 transition hover:shadow-md ${pen.occupied ? "bg-green-700 text-white ring-green-800" : "bg-white text-slate-800 ring-black/5"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold">Pen {pen.penCode}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${pen.occupied ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>{pen.occupied ? "● Occupied" : "○ Free"}</span>
                  </div>
                  <p className={`mt-1 text-xs ${pen.occupied ? "text-green-100" : "text-slate-500"}`}>{pen.occupiedCount} pig{pen.occupiedCount === 1 ? "" : "s"} / cap {pen.capacity}</p>
                  <div className="mt-2 flex min-h-[28px] flex-wrap gap-1">
                    {pen.occupants.slice(0, 4).map((o) => (
                      <span key={o.id} className={`rounded-lg px-1.5 py-0.5 text-[11px] font-bold ${pen.occupied ? "bg-white/20" : "bg-green-50 text-green-800"}`}>{o.pigTag}</span>
                    ))}
                    {pen.occupants.length > 4 && <span className="text-[11px] font-bold">+{pen.occupants.length - 4}</span>}
                  </div>
                  {pen.notes && <p className={`mt-2 truncate text-xs italic ${pen.occupied ? "text-green-100" : "text-slate-400"}`}>📝 {pen.notes}</p>}
                </button>
              ))}
            </div>
          </section>
        );
      })}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing ? `Pen ${editing.penCode} — ${editing.block}` : ""}>
        {editing && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge tone={editing.occupied ? "green" : "slate"}>{editing.occupied ? "Occupied" : "Available"}</Badge>
              <span className="text-sm text-slate-500">{editing.occupiedCount} pigs • capacity {editing.capacity}</span>
            </div>
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">Pigs in this pen</p>
              {editing.occupants.length === 0 ? <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">No pigs assigned. Move pigs here below.</p> : (
                <div className="space-y-1.5">
                  {editing.occupants.map((o) => (
                    <div key={o.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                      <span className="font-bold text-slate-800">{o.pigTag} <span className="font-medium text-slate-500">• {o.category} • {o.breed}</span></span>
                      {canEdit && <button onClick={() => removeFromPen(o.id)} className="rounded-lg bg-white px-2 py-1 text-xs font-bold text-red-600 ring-1 ring-slate-200 hover:bg-red-50">Remove</button>}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {canEdit && (
              <>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                  <Field label="Move a pig into this pen">
                    <select className={inputCls} value={movePig} onChange={(e) => setMovePig(e.target.value)}>
                      <option value="">Select pig…</option>
                      {pigs.filter((p) => p.status === "active" && p.penId !== editing.id).map((p) => (
                        <option key={p.id} value={p.id}>{p.pigTag} — {p.category} ({p.breed})</option>
                      ))}
                    </select>
                  </Field>
                  <div className="flex items-end"><Btn onClick={addPigToPen} disabled={!movePig}>Move in</Btn></div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Capacity"><input type="number" min="1" max="30" className={inputCls} value={capacity} onChange={(e) => setCapacity(e.target.value)} /></Field>
                  <Field label="Pen notes"><input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Needs repair, farrowing…" /></Field>
                </div>
                <Btn onClick={save} className="w-full">💾 Save pen details</Btn>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
