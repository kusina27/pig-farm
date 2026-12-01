"use client";
import { useMemo, useState } from "react";
import { Card, Btn, Field, inputCls, Modal, Badge, Empty } from "./ui";

export type Pig = {
  id: number; pigTag: string; breed: string; category: string; sex: string;
  dob: string | null; weightKg: string | null; penId: number | null; status: string; notes: string | null;
};
export type PenOpt = { id: number; penCode: string; block: string };

const BREEDS = ["Duroc", "Landrace"];
const CATS = ["Piglet", "Matured Pig", "Sow", "Boar"];
const STATUS = ["active", "sold", "deceased", "transferred"];

export default function Livestock({ pigs, pens, reload, canEdit, canDelete }: { pigs: Pig[]; pens: PenOpt[]; reload: () => void; canEdit: boolean; canDelete: boolean }) {
  const [q, setQ] = useState("");
  const [fBreed, setFBreed] = useState("");
  const [fCat, setFCat] = useState("");
  const [fSex, setFSex] = useState("");
  const [fPen, setFPen] = useState("");
  const [fStatus, setFStatus] = useState("active");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Pig | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [form, setForm] = useState({ pigTag: "", breed: "Duroc", category: "Piglet", sex: "Female", dob: "", weightKg: "", penId: "", status: "active", notes: "" });

  const penName = (id: number | null) => pens.find((p) => p.id === id)?.penCode ?? "—";

  const filtered = useMemo(() => pigs.filter((p) => {
    if (fStatus && p.status !== fStatus) return false;
    if (fBreed && p.breed !== fBreed) return false;
    if (fCat && p.category !== fCat) return false;
    if (fSex && p.sex !== fSex) return false;
    if (fPen && String(p.penId ?? "") !== fPen) return false;
    if (q) {
      const s = `${p.pigTag} ${p.breed} ${p.category} ${p.notes ?? ""}`.toLowerCase();
      if (!s.includes(q.toLowerCase())) return false;
    }
    return true;
  }), [pigs, q, fBreed, fCat, fSex, fPen, fStatus]);

  function openNew() {
    setEditing(null);
    setForm({ pigTag: "", breed: "Duroc", category: "Piglet", sex: "Female", dob: "", weightKg: "", penId: "", status: "active", notes: "" });
    setErr(""); setShowForm(true);
  }
  function openEdit(p: Pig) {
    setEditing(p);
    setForm({ pigTag: p.pigTag, breed: p.breed, category: p.category, sex: p.sex, dob: p.dob ?? "", weightKg: p.weightKg ?? "", penId: p.penId ? String(p.penId) : "", status: p.status, notes: p.notes ?? "" });
    setErr(""); setShowForm(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setErr("");
    try {
      const payload = { ...form, weightKg: form.weightKg || null, dob: form.dob || null, penId: form.penId ? Number(form.penId) : null };
      const res = await fetch(editing ? `/api/pigs/${editing.id}` : "/api/pigs", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Save failed");
      setShowForm(false); reload();
    } catch (e: unknown) { setErr(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  async function remove(p: Pig) {
    if (!confirm(`Delete ${p.pigTag}? This removes it permanently.`)) return;
    const res = await fetch(`/api/pigs/${p.id}`, { method: "DELETE" });
    const j = await res.json();
    if (!res.ok) { alert(j.error || "Delete failed"); return; }
    reload();
  }

  async function move(p: Pig, penId: string) {
    const res = await fetch(`/api/pigs/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ penId: penId ? Number(penId) : null }) });
    if (!res.ok) { const j = await res.json(); alert(j.error || "Move failed"); return; }
    reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">🐖 Livestock — {pigs.filter((p) => p.status === "active").length} active pigs</h2>
          <p className="text-sm text-slate-500">Register, search, filter and move pigs between pens.</p>
        </div>
        {canEdit && <Btn onClick={openNew}>＋ Register pig</Btn>}
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2"><Field label="Search"><input className={inputCls} placeholder="Search ID, breed, notes…" value={q} onChange={(e) => setQ(e.target.value)} /></Field></div>
          <Field label="Breed"><select className={inputCls} value={fBreed} onChange={(e) => setFBreed(e.target.value)}><option value="">All</option>{BREEDS.map((b) => <option key={b} value={b}>{b}</option>)}</select></Field>
          <Field label="Category"><select className={inputCls} value={fCat} onChange={(e) => setFCat(e.target.value)}><option value="">All</option>{CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
          <Field label="Sex"><select className={inputCls} value={fSex} onChange={(e) => setFSex(e.target.value)}><option value="">All</option><option>Male</option><option>Female</option></select></Field>
          <Field label="Pen"><select className={inputCls} value={fPen} onChange={(e) => setFPen(e.target.value)}><option value="">All pens</option>{pens.map((p) => <option key={p.id} value={p.id}>{p.penCode}</option>)}</select></Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {["active", "sold", "deceased", "transferred", ""].map((s) => (
            <button key={s || "all"} onClick={() => setFStatus(s)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${fStatus === s ? "bg-green-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s === "" ? `All (${pigs.length})` : `${s[0].toUpperCase() + s.slice(1)} (${pigs.filter((p) => p.status === s).length})`}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? <Empty title="No pigs found" hint="Try clearing the search or filters, or register a new pig." /> : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Pig ID</th><th className="px-4 py-3">Breed</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Sex</th><th className="px-4 py-3">Pen</th><th className="px-4 py-3">Weight</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 no-print">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-green-50/40">
                    <td className="px-4 py-3 font-extrabold text-green-800">{p.pigTag}</td>
                    <td className="px-4 py-3">{p.breed}</td>
                    <td className="px-4 py-3"><Badge tone={p.category === "Piglet" ? "amber" : p.category === "Sow" ? "purple" : p.category === "Boar" ? "slate" : "green"}>{p.category}</Badge></td>
                    <td className="px-4 py-3">{p.sex}</td>
                    <td className="px-4 py-3">
                      {canEdit ? (
                        <select value={p.penId ?? ""} onChange={(e) => move(p, e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold">
                          <option value="">—</option>
                          {pens.map((pen) => <option key={pen.id} value={pen.id}>{pen.penCode}</option>)}
                        </select>
                      ) : penName(p.penId)}
                    </td>
                    <td className="px-4 py-3">{p.weightKg ? `${p.weightKg} kg` : "—"}</td>
                    <td className="px-4 py-3"><Badge tone={p.status === "active" ? "green" : p.status === "deceased" ? "red" : "amber"}>{p.status}</Badge></td>
                    <td className="px-4 py-3 no-print">
                      <div className="flex gap-1.5">
                        {canEdit && <button onClick={() => openEdit(p)} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200">Edit</button>}
                        {canDelete && <button onClick={() => remove(p)} className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100">Delete</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? `Edit ${editing.pigTag}` : "Register new pig"} wide>
        <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Pig ID * (e.g. PIG-015)"><input className={inputCls} value={form.pigTag} onChange={(e) => setForm({ ...form, pigTag: e.target.value.toUpperCase() })} required placeholder="PIG-015" /></Field>
          <Field label="Breed *"><select className={inputCls} value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })}>{BREEDS.map((b) => <option key={b}>{b}</option>)}</select></Field>
          <Field label="Category *"><select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Sex *"><select className={inputCls} value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}><option>Male</option><option>Female</option></select></Field>
          <Field label="Date of birth"><input type="date" className={inputCls} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></Field>
          <Field label="Weight (kg)"><input type="number" step="0.1" min="0" className={inputCls} value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} placeholder="e.g. 25" /></Field>
          <Field label="Pen"><select className={inputCls} value={form.penId} onChange={(e) => setForm({ ...form, penId: e.target.value })}><option value="">— No pen —</option>{pens.map((p) => <option key={p.id} value={p.id}>{p.penCode} ({p.block})</option>)}</select></Field>
          <Field label="Status"><select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STATUS.map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
          <div className="sm:col-span-2"><Field label="Notes"><textarea className={inputCls} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Health, litter, behaviour…" /></Field></div>
          {err && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 sm:col-span-2">{err}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <Btn type="submit" disabled={saving} className="flex-1">{saving ? "Saving…" : editing ? "Save changes" : "Register pig"}</Btn>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}
