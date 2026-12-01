"use client";
import React from "react";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/5 ${className}`}>{children}</div>;
}

export function StatCard({ label, value, sub, icon, accent = "bg-green-700" }: { label: string; value: string | number; sub?: string; icon: string; accent?: string }) {
  return (
    <Card className="flex items-center gap-4 p-4 sm:p-5">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl text-white ${accent}`}>{icon}</div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900">{value}</p>
        {sub && <p className="truncate text-xs text-slate-500">{sub}</p>}
      </div>
    </Card>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400";

export function Btn({ children, onClick, variant = "primary", type = "button", disabled, className = "" }: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "dark" | "ghost" | "danger" | "soft"; type?: "button" | "submit"; disabled?: boolean; className?: string }) {
  const styles: Record<string, string> = {
    primary: "bg-green-700 text-white hover:bg-green-800",
    dark: "bg-slate-900 text-white hover:bg-slate-800",
    ghost: "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
    soft: "bg-green-50 text-green-800 ring-1 ring-green-200 hover:bg-green-100",
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`anim-fade-up w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[92vh] overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-200">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon = "🐷", title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
      <div className="text-4xl">{icon}</div>
      <p className="mt-2 font-bold text-slate-700">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-slate-500">{hint}</p>}
    </div>
  );
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "amber" | "red" | "blue" | "purple" }) {
  const map: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-green-100 text-green-800",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-800",
    purple: "bg-purple-100 text-purple-800",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${map[tone]}`}>{children}</span>;
}

// Simple SVG charts — no external deps
export function Donut({ segments, size = 170 }: { segments: { label: string; value: number; color: string }[]; size?: number }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let acc = 0;
  const R = 60;
  const C = 2 * Math.PI * R;
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 160 160" width={size} height={size} className="-rotate-90">
          <circle cx="80" cy="80" r={R} fill="none" stroke="#eef2ee" strokeWidth="22" />
          {segments.map((s, i) => {
            const frac = s.value / total;
            const dash = frac * C;
            const gap = C - dash;
            const offset = -acc * C;
            acc += frac;
            return <circle key={i} cx="80" cy="80" r={R} fill="none" stroke={s.color} strokeWidth="22" strokeDasharray={`${dash} ${gap}`} strokeDashoffset={offset} strokeLinecap="butt" />;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-slate-900">{total}</span>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">pigs</span>
        </div>
      </div>
      <div className="w-full space-y-2">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm">
            <span className="flex items-center gap-2 font-medium text-slate-700"><span className="h-3 w-3 rounded-full" style={{ background: s.color }} />{s.label}</span>
            <span className="font-extrabold text-slate-900">{s.value} <span className="font-medium text-slate-400">({total ? Math.round((s.value / total) * 100) : 0}%)</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Bars({ data, color = "#15803d" }: { data: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2.5">
      {data.map((d, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600">{d.label}</span>
            <span className="text-slate-900">{d.value} kg</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(3, (d.value / max) * 100)}%`, background: color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(10, ...data.map((d) => d.value));
  const W = 640, H = 190, P = 28;
  const step = data.length > 1 ? (W - P * 2) / (data.length - 1) : 0;
  const pts = data.map((d, i) => ({ x: P + i * step, y: H - P - (d.value / max) * (H - P * 2), ...d }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  return (
    <div className="w-full overflow-x-auto scroll-thin">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full min-w-[520px]">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={P} x2={W - P} y1={H - P - f * (H - P * 2)} y2={H - P - f * (H - P * 2)} stroke="#e5e7eb" strokeDasharray="4 4" />
        ))}
        <path d={`${path} L${(W - P).toFixed(1)},${H - P} L${P},${H - P} Z`} fill="rgba(22,163,74,0.12)" stroke="none" />
        <path d={path} fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#15803d" stroke="#fff" strokeWidth="2" />
            {(i % 2 === 0 || i === pts.length - 1) && (
              <text x={p.x} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="700">{p.label}</text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
