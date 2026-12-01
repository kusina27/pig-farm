"use client";
import { useState } from "react";
import { Card, Btn, Field, inputCls, Badge, Empty } from "./ui";

export type AppUser = { id: number; username: string; fullName: string; role: string; active: boolean };

export default function Users({ users, reload }: { users: AppUser[]; reload: () => void }) {
  const [form, setForm] = useState({ username: "", password: "", fullName: "", role: "worker" });
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    const res = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, active: true }) });
    const j = await res.json();
    if (!res.ok) { setErr(j.error || "Failed"); return; }
    setForm({ username: "", password: "", fullName: "", role: "worker" });
    setMsg(`User ${j.user.username} created.`);
    reload();
  }

  async function toggle(u: AppUser) {
    await fetch(`/api/users/${u.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !u.active }) });
    reload();
  }
  async function changeRole(u: AppUser, role: string) {
    await fetch(`/api/users/${u.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }) });
    reload();
  }
  async function resetPw(u: AppUser) {
    const pw = prompt(`New password for ${u.username} (min 4 chars):`);
    if (!pw) return;
    const res = await fetch(`/api/users/${u.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (!res.ok) alert("Failed");
    else alert("Password updated.");
  }
  async function del(u: AppUser) {
    if (!confirm(`Delete user ${u.username}?`)) return;
    const res = await fetch(`/api/users/${u.id}`, { method: "DELETE" });
    const j = await res.json();
    if (!res.ok) { alert(j.error || "Failed"); return; }
    reload();
  }

  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-extrabold text-slate-900">👥 User management</h2><p className="text-sm text-slate-500">Admins have full access • Managers handle livestock, feeding, housing & records • Workers have limited access.</p></div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(["admin", "manager", "worker"] as const).map((r) => (
          <Card key={r} className="p-4">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{r}s</p>
            <p className="text-3xl font-extrabold text-slate-900">{users.filter((u) => u.role === r).length}</p>
            <p className="text-xs text-slate-500">{r === "admin" ? "Full access to everything" : r === "manager" ? "Livestock, feed, housing, records" : "View + record daily tasks"}</p>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <h3 className="mb-3 font-extrabold">＋ Add user</h3>
        <form onSubmit={create} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Full name"><input className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required placeholder="e.g. Jane Wanjiru" /></Field>
          <Field label="Username"><input className={inputCls} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/\s/g, "") })} required placeholder="e.g. jane" /></Field>
          <Field label="Password"><input type="password" className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required placeholder="Min 4 chars" /></Field>
          <Field label="Role"><select className={inputCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="admin">Administrator</option><option value="manager">Farm manager</option><option value="worker">Farm worker</option></select></Field>
          <div className="flex items-end"><Btn type="submit" className="w-full">Create</Btn></div>
        </form>
        {err && <p className="mt-2 text-sm font-bold text-red-600">{err}</p>}
        {msg && <p className="mt-2 text-sm font-bold text-green-700">{msg}</p>}
      </Card>

      {users.length === 0 ? <Empty title="No users" /> : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="bg-slate-50 text-xs uppercase text-slate-500"><th className="px-4 py-3">Name</th><th className="px-4 py-3">Username</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-bold">{u.fullName}</td>
                    <td className="px-4 py-3">@{u.username}</td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold">
                        <option value="admin">admin</option><option value="manager">manager</option><option value="worker">worker</option>
                      </select>
                    </td>
                    <td className="px-4 py-3"><Badge tone={u.active ? "green" : "red"}>{u.active ? "Active" : "Disabled"}</Badge></td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5">
                      <button onClick={() => toggle(u)} className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold hover:bg-slate-200">{u.active ? "Disable" : "Enable"}</button>
                      <button onClick={() => resetPw(u)} className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100">Password</button>
                      <button onClick={() => del(u)} className="rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-100">Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card className="bg-green-900 p-5 text-green-50">
        <h3 className="font-extrabold">🔑 Default logins (change passwords after first login)</h3>
        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-white/10 p-3"><b>Administrator</b><br />user: <code>admin</code><br />pass: <code>admin123</code></div>
          <div className="rounded-xl bg-white/10 p-3"><b>Farm manager</b><br />user: <code>manager</code><br />pass: <code>manager123</code></div>
          <div className="rounded-xl bg-white/10 p-3"><b>Farm worker</b><br />user: <code>worker</code><br />pass: <code>worker123</code></div>
        </div>
      </Card>
    </div>
  );
}
