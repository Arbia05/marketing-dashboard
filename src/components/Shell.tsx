"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Building2, Calculator, LayoutDashboard, Menu, RotateCcw, Search, Sparkles, X } from "lucide-react";
import type { Filters } from "@/lib/filters";
import AskAI from "./AskAI";

export type Action = { filters: Filters; page?: string; client?: string; reset?: boolean };
type Opts = { quarters: string[]; companies: string[]; types: string[]; locations: string[] };
type Ctx = {
  filters: Filters; setFilters: (f: Filters) => void; client: string; setClient: (c: string) => void;
  opts: Opts | null; askAI: (q: string) => void; pendingQ: string | null; clearPending: () => void;
  aiOpen: boolean; setAiOpen: (b: boolean) => void; apply: (a: Action) => void;
};
const DashCtx = createContext<Ctx>(null as any);
export const useDash = () => useContext(DashCtx);

export const PATHS: Record<string, string> = { executive: "/", campaign: "/campaign", client: "/client", benchmark: "/benchmark" };
const NAV = [
  { href: "/", label: "Executive Dashboard", Icon: LayoutDashboard },
  { href: "/campaign", label: "Campaign Analysis", Icon: BarChart3 },
  { href: "/client", label: "Client Detail", Icon: Building2 },
  { href: "/benchmark", label: "DAX Analysis", Icon: Calculator },
];

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), router = useRouter();
  const [filters, setFilters] = useState<Filters>({});
  const [client, setClient] = useState("");
  const [opts, setOpts] = useState<Opts | null>(null);
  const [pendingQ, setPendingQ] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [today, setToday] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setToday(new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
    fetch("/api/dashboard?view=options").then((r) => r.json()).then(setOpts).catch(() => {});
  }, []);
  useEffect(() => { setMenu(false); }, [path]);

  const askAI = (q: string) => { setPendingQ(q); setAiOpen(true); };
  const apply = (a: Action) => {
    setFilters(a.reset ? { ...a.filters } : { ...filters, ...a.filters });
    if (a.client) setClient(a.client);
    if (a.page && PATHS[a.page]) router.push(PATHS[a.page]);
  };
  const set = (k: keyof Filters, v: string) => setFilters({ ...filters, [k]: v || undefined });

  const slicers: [keyof Filters, string, string[]][] = [
    ["quarter", "Quarter", opts?.quarters ?? []], ["company", "Company", opts?.companies ?? []],
    ["type", "Campaign Type", opts?.types ?? []], ["location", "Location", opts?.locations ?? []],
  ];

  const Sidebar = (
    <aside className="flex h-full w-64 flex-col bg-gradient-to-b from-[#2E0F66] to-[#3B1278] p-5 text-[#E9D5FF]">
      <div className="mb-8 flex flex-col items-center gap-2 pt-2 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#C4B5FD] text-2xl font-extrabold text-white">K5</div>
        <div className="text-sm font-bold text-white">Kelompok 5</div>
        <div className="text-xs opacity-70">Marketing Analytics</div>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ href, label, Icon }) => {
          const on = path === href;
          return (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${on ? "bg-white text-[#2E0F66]" : "hover:bg-white/10"}`}>
              <Icon size={17} /> {label}
            </Link>
          );
        })}
        <button onClick={() => setAiOpen(true)} className="mt-1 flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-semibold hover:bg-white/10">
          <Sparkles size={17} /> Tanya AI
        </button>
      </nav>
      <button onClick={() => { setFilters({}); setClient(""); }} className="flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-white/10">
        <RotateCcw size={17} /> Reset filter
      </button>
    </aside>
  );

  return (
    <DashCtx.Provider value={{ filters, setFilters, client, setClient, opts, askAI, pendingQ, clearPending: () => setPendingQ(null), aiOpen, setAiOpen, apply }}>
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">{Sidebar}</div>
      {menu && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          {Sidebar}
          <button aria-label="Tutup menu" className="flex-1 bg-black/40" onClick={() => setMenu(false)}><X className="m-4 text-white" /></button>
        </div>
      )}
      <div className={`min-h-screen transition-[padding] lg:pl-64 ${aiOpen ? "xl:pr-[400px]" : ""}`}>
        <header className="sticky top-0 z-20 border-b border-violet-200/60 bg-[#EDE9FE]/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <button aria-label="Buka menu" className="rounded-xl bg-white p-2 lg:hidden" onClick={() => setMenu(true)}><Menu size={20} /></button>
            <div className="mr-auto">
              <h1 className="text-xl font-extrabold tracking-tight text-[#2E0F66] md:text-2xl">WELCOME, KELOMPOK 5</h1>
              <p className="text-xs text-violet-700/80">{today ? `Hari ini ${today}` : "\u00A0"}</p>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (search.trim()) { askAI(search.trim()); setSearch(""); } }}
              className="flex w-full max-w-sm items-center rounded-full bg-white pl-4 shadow-sm md:w-auto md:min-w-[280px]">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari data atau tanyakan sesuatu…" aria-label="Pencarian"
                className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-violet-400" />
              <button aria-label="Cari" className="p-2.5 text-violet-700"><Search size={16} /></button>
            </form>
            <button onClick={() => setAiOpen(!aiOpen)} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2 text-sm font-bold text-white shadow-md">
              <Sparkles size={16} /> Tanya AI
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {slicers.map(([k, label, list]) => (
              <label key={k} className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-violet-800 shadow-sm">
                {label}
                <select value={filters[k] ?? ""} onChange={(e) => set(k, e.target.value)} className="bg-transparent font-bold text-[#2E0F66] outline-none">
                  <option value="">Semua</option>
                  {list.map((v) => <option key={v}>{v}</option>)}
                </select>
              </label>
            ))}
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
      <AskAI />
    </DashCtx.Provider>
  );
}
