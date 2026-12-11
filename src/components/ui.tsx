"use client";
import { useEffect, useState, type ReactNode } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, Treemap, XAxis, YAxis,
} from "recharts";
import { useDash } from "./Shell";

export const COLORS = ["#5B21B6", "#7C3AED", "#A78BFA", "#C4B5FD", "#4C1D95", "#DDD6FE"];
export const compact = (v: number) => new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(v ?? 0);
export const dec = (v: number, d = 2) => (v ?? 0).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
export const full = (v: number) => Math.round(v ?? 0).toLocaleString("id-ID");
const tip = (v: any) => (typeof v === "number" ? v.toLocaleString("id-ID", { maximumFractionDigits: 2 }) : v);

export function useData<T = any>(view: string, extra: Record<string, string | number | undefined> = {}, enabled = true) {
  const { filters } = useDash();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const params = new URLSearchParams({ view });
  Object.entries({ ...filters, ...extra }).forEach(([k, v]) => v !== undefined && v !== "" && params.set(k, String(v)));
  const key = params.toString();
  useEffect(() => {
    if (!enabled) return;
    let off = false;
    setError("");
    fetch(`/api/dashboard?${key}`).then((r) => r.json()).then((j) => {
      if (off) return;
      if (j.error) setError(j.error); else setData(j);
    }).catch((e) => !off && setError(e.message));
    return () => { off = true; };
  }, [key, enabled]);
  return { data, error };
}

export function State({ error }: { error?: string }) {
  return error ? (
    <div className="rounded-3xl bg-white p-8 text-sm text-red-600 shadow">
      Data tidak dapat dimuat: {error}. Periksa DATABASE_URL dan pastikan seed sudah dijalankan.
    </div>
  ) : <div className="rounded-3xl bg-white p-8 text-sm text-violet-500 shadow">Memuat data…</div>;
}

export const Card = ({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) => (
  <section className={`rounded-3xl bg-white p-5 shadow-[0_4px_24px_rgba(91,33,182,0.08)] ${className}`}>
    {title && <h2 className="mb-3 text-sm font-bold text-[#2E0F66]">{title}</h2>}
    {children}
  </section>
);

export const Badge = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ok ? "bg-[#D1FAE5] text-[#059669]" : "bg-[#FEE2E2] text-[#DC2626]"}`}>{children}</span>
);

export function Kpi({ label, value, primary, spark, badge }: { label: string; value: ReactNode; primary?: boolean; spark?: number[]; badge?: ReactNode }) {
  const d = spark?.map((v, i) => ({ i, v }));
  return (
    <div className={`rounded-3xl p-5 shadow-[0_4px_24px_rgba(91,33,182,0.08)] ${primary ? "bg-gradient-to-br from-[#5B21B6] to-[#7C3AED] text-white" : "bg-white text-[#2E0F66]"}`}>
      <div className={`text-xs font-semibold ${primary ? "text-violet-200" : "text-violet-500"}`}>{label}</div>
      <div className="mt-1 flex items-center gap-2 text-2xl font-extrabold">{value}{badge}</div>
      {d && (
        <div className="mt-2 h-9">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={d}><Line type="monotone" dataKey="v" dot={false} strokeWidth={2} stroke={primary ? "#fff" : "#7C3AED"} isAnimationActive={false} /></LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

const H = 270;
const axis = { fontSize: 11, fill: "#6D28D9" };
const grid = <CartesianGrid strokeDasharray="3 3" stroke="#EDE9FE" />;

export function Bars({ data, x, y, horizontal, fmt = compact, colorBy }: { data: any[]; x: string; y: string; horizontal?: boolean; fmt?: (v: number) => string; colorBy?: (r: any) => string }) {
  return (
    <ResponsiveContainer width="100%" height={H}>
      <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ left: horizontal ? 8 : 0, right: 12 }}>
        {grid}
        {horizontal ? <XAxis type="number" tick={axis} tickFormatter={fmt} /> : <XAxis dataKey={x} tick={axis} interval={0} />}
        {horizontal ? <YAxis type="category" dataKey={x} tick={axis} width={130} /> : <YAxis tick={axis} tickFormatter={fmt} width={52} />}
        <Tooltip formatter={tip} cursor={{ fill: "#F3F0FF" }} />
        <Bar dataKey={y} fill="#7C3AED" radius={horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0]}>
          {colorBy && data.map((r, i) => <Cell key={i} fill={colorBy(r)} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Trend({ data, y, label, column }: { data: any[]; y: string; label: string; column?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={H}>
      {column ? (
        <BarChart data={data}>{grid}<XAxis dataKey="m" tick={axis} /><YAxis tick={axis} tickFormatter={compact} width={52} />
          <Tooltip formatter={tip} /><Bar dataKey={y} name={label} fill="#7C3AED" radius={[6, 6, 0, 0]} /></BarChart>
      ) : (
        <AreaChart data={data}>
          <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7C3AED" stopOpacity={0.35} /><stop offset="100%" stopColor="#7C3AED" stopOpacity={0} /></linearGradient></defs>
          {grid}<XAxis dataKey="m" tick={axis} /><YAxis tick={axis} tickFormatter={compact} width={52} /><Tooltip formatter={tip} />
          <Area type="monotone" dataKey={y} name={label} stroke="#5B21B6" strokeWidth={3} fill="url(#g)" />
        </AreaChart>
      )}
    </ResponsiveContainer>
  );
}

export function Donut({ data, name = "name", value = "value", colors = COLORS }: { data: any[]; name?: string; value?: string; colors?: string[] }) {
  return (
    <ResponsiveContainer width="100%" height={H}>
      <PieChart>
        <Pie data={data} dataKey={value} nameKey={name} innerRadius={62} outerRadius={98} paddingAngle={2} stroke="none">
          {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
        </Pie>
        <Tooltip formatter={tip} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function TreeCell(p: any) {
  const { x, y, width, height, index, name } = p;
  const i = (index ?? 0) % COLORS.length;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={10} fill={COLORS[i]} stroke="#fff" strokeWidth={3} />
      {width > 96 && height > 34 && <text x={x + 10} y={y + 22} fontSize={12} fontWeight={700} fill={i >= 2 && i !== 4 ? "#2E0F66" : "#fff"}>{name}</text>}
    </g>
  );
}
export const Tree = ({ data }: { data: any[] }) => (
  <ResponsiveContainer width="100%" height={H}>
    <Treemap data={data} dataKey="size" nameKey="name" content={<TreeCell />} isAnimationActive={false}><Tooltip formatter={tip} /></Treemap>
  </ResponsiveContainer>
);

export const Combo = ({ data }: { data: any[] }) => (
  <ResponsiveContainer width="100%" height={H}>
    <ComposedChart data={data}>
      {grid}<XAxis dataKey="name" tick={axis} /><YAxis yAxisId="l" tick={axis} width={36} /><YAxis yAxisId="r" orientation="right" tick={axis} width={36} />
      <Tooltip formatter={tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
      <Bar yAxisId="l" dataKey="roi" name="Avg ROI" fill="#A78BFA" radius={[8, 8, 0, 0]} />
      <Line yAxisId="r" type="monotone" dataKey="engagement" name="Engagement Score" stroke="#2E0F66" strokeWidth={3} dot={{ r: 4 }} />
    </ComposedChart>
  </ResponsiveContainer>
);

export type Col = { key: string; label: string; fmt?: (v: any, row: any) => ReactNode; right?: boolean };
export function Table({ cols, rows, onRow }: { cols: Col[]; rows: any[]; onRow?: (r: any) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-violet-100 text-left text-xs text-violet-500">
          {cols.map((c) => <th key={c.key} className={`px-3 py-2 font-semibold ${c.right ? "text-right" : ""}`}>{c.label}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} onClick={() => onRow?.(r)} className={`border-b border-violet-50 ${onRow ? "cursor-pointer hover:bg-violet-50" : ""}`}>
              {cols.map((c) => <td key={c.key} className={`px-3 py-2.5 ${c.right ? "text-right tabular-nums" : ""}`}>{c.fmt ? c.fmt(r[c.key], r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
