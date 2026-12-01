"use client";
import { Card, StatCard, Donut, Bars, TrendChart, Badge } from "./ui";

export type DashData = {
  livestock: { total: number; piglets: number; matured: number; sows: number; boars: number; byBreed: Record<string, number>; byCategory: { name: string; value: number }[] };
  feed: { maturedDaily: number; pigletsDaily: number; daily: number; weekly: number; monthly: number; next30: number; stock: number; minStock: number; minDays: number; lowStock: boolean; purchased: number; consumed: number };
  housing: { total: number; occupied: number; available: number };
  trend: { date: string; full: string; kg: number }[];
  recentFarm: { id: number; date: string; recordType: string; title: string }[];
};

export default function Dashboard({ data, refresh }: { data: DashData | null; refresh: () => void }) {
  if (!data) return <div className="rounded-2xl bg-white p-10 text-center text-slate-500">Loading farm data…</div>;
  const L = data.livestock, F = data.feed, H = data.housing;
  return (
    <div className="space-y-5">
      {F.lowStock && (
        <div className="flex flex-col gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-extrabold text-red-800">Low feed stock! Only {F.stock.toFixed(1)} kg left.</p>
              <p className="text-sm text-red-700">You need about {F.daily.toFixed(1)} kg/day. Minimum for {F.minDays} days is {F.minStock.toFixed(1)} kg. Please purchase feed soon.</p>
            </div>
          </div>
          <Badge tone="red">Action needed</Badge>
        </div>
      )}

      <section>
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-500">🐖 Livestock overview</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <StatCard label="Total pigs" value={L.total} sub="Active animals" icon="🐷" />
          <StatCard label="Piglets" value={L.piglets} sub="Young pigs" icon="🐽" accent="bg-amber-500" />
          <StatCard label="Matured" value={L.matured} sub="Growers / finishers" icon="🐗" accent="bg-emerald-600" />
          <StatCard label="Sows" value={L.sows} sub="Breeding females" icon="💗" accent="bg-pink-600" />
          <StatCard label="Boars" value={L.boars} sub="Breeding males" icon="♂️" accent="bg-slate-700" />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-500">🌾 Feed overview</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Daily total" value={`${F.daily.toFixed(1)} kg`} sub={`M ${F.maturedDaily.toFixed(1)} + P ${F.pigletsDaily.toFixed(1)}`} icon="🥣" />
          <StatCard label="Weekly need" value={`${F.weekly.toFixed(0)} kg`} sub="7 days" icon="📦" accent="bg-lime-600" />
          <StatCard label="Monthly need" value={`${F.monthly.toFixed(0)} kg`} sub="30 days" icon="🚜" accent="bg-teal-600" />
          <StatCard label="Feed in store" value={`${F.stock.toFixed(0)} kg`} sub={F.lowStock ? "LOW — buy feed" : `${(F.stock / Math.max(1, F.daily)).toFixed(1)} days left`} icon="🏚️" accent={F.lowStock ? "bg-red-600" : "bg-green-700"} />
        </div>
        <Card className="mt-3 flex flex-col gap-2 p-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <span>📊 Next 30 days you will need about <b className="text-slate-900">{F.next30.toFixed(0)} kg</b> of feed ({F.maturedDaily.toFixed(1)} kg/day matured + {F.pigletsDaily.toFixed(1)} kg/day piglets).</span>
          <button onClick={refresh} className="rounded-xl bg-green-50 px-3 py-1.5 font-bold text-green-800 ring-1 ring-green-200 hover:bg-green-100">↻ Refresh</button>
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-500">🏠 Housing overview</h2>
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Total pens" value={H.total} sub="A + B + Maternity" icon="🏠" />
          <StatCard label="Occupied" value={H.occupied} sub="Has pigs" icon="🟢" accent="bg-emerald-600" />
          <StatCard label="Available" value={H.available} sub="Empty pens" icon="⚪" accent="bg-slate-500" />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-1 font-extrabold text-slate-900">Pig population distribution</h3>
          <p className="mb-4 text-xs text-slate-500">Live counts from the pig register</p>
          <Donut segments={[
            { label: "Piglets", value: L.piglets, color: "#f59e0b" },
            { label: "Matured pigs", value: L.matured, color: "#16a34a" },
            { label: "Sows", value: L.sows, color: "#ec4899" },
            { label: "Boars", value: L.boars, color: "#334155" },
          ]} />
        </Card>
        <Card className="p-5">
          <h3 className="mb-1 font-extrabold text-slate-900">Breed split</h3>
          <p className="mb-4 text-xs text-slate-500">Duroc vs Landrace</p>
          <Donut segments={[
            { label: "Duroc", value: L.byBreed["Duroc"] ?? 0, color: "#92400e" },
            { label: "Landrace", value: L.byBreed["Landrace"] ?? 0, color: "#0284c7" },
          ]} />
          <div className="mt-4">
            <h4 className="mb-2 text-sm font-bold text-slate-700">Feed use by group (kg/day)</h4>
            <Bars data={[
              { label: "Matured pigs", value: F.maturedDaily },
              { label: "Piglets", value: F.pigletsDaily },
              { label: "Total", value: F.daily },
            ]} />
          </div>
        </Card>
      </section>

      <Card className="p-5">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-slate-900">Daily feed consumption — last 14 days</h3>
            <p className="text-xs text-slate-500">From feed consumption records (kg per day)</p>
          </div>
          <Badge tone="green">Target {F.daily.toFixed(1)} kg/day</Badge>
        </div>
        <TrendChart data={data.trend.map((t) => ({ label: t.date, value: t.kg }))} />
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 font-extrabold text-slate-900">🕘 Latest farm activity</h3>
        {data.recentFarm.length === 0 ? <p className="text-sm text-slate-500">No records yet.</p> : (
          <div className="divide-y divide-slate-100">
            {data.recentFarm.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="font-medium text-slate-700">📝 {r.title}</span>
                <span className="shrink-0 text-xs text-slate-400">{r.date}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
