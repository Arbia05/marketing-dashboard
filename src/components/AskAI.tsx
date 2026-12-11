"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2, Send, Sparkles, X } from "lucide-react";
import { useDash, type Action } from "./Shell";

type Tbl = { columns: string[]; rows: Record<string, any>[] };
type Msg = { role: "user" | "assistant"; text: string; tables?: Tbl[]; actions?: Action[]; tools?: string[]; error?: string };

const CHIPS = [
  "Kanal mana dengan Cost per Click paling rendah?",
  "Bandingkan ROI tiap Campaign Type di Q2",
  "Klien mana yang ROI-nya di bawah benchmark?",
];
const PAGE: Record<string, string> = { "/": "executive", "/campaign": "campaign", "/client": "client", "/benchmark": "benchmark" };
const TOOL_LABEL: Record<string, string> = {
  query_marketing_db: "Menjalankan query database", calculate_marketing_metrics: "Menghitung metrik", update_dashboard_filters: "Menyiapkan filter dashboard",
};
const cell = (v: any) => (typeof v === "number" ? v.toLocaleString("id-ID", { maximumFractionDigits: 2 }) : String(v ?? ""));

export default function AskAI() {
  const { aiOpen, setAiOpen, pendingQ, clearPending, filters, apply } = useDash();
  const path = usePathname();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const sid = useRef(Math.random().toString(36).slice(2));
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  useEffect(() => { if (pendingQ && !busy) { clearPending(); send(pendingQ); } }, [pendingQ]); // eslint-disable-line

  const patch = (fn: (m: Msg) => Msg) => setMsgs((p) => { const c = [...p]; c[c.length - 1] = fn(c[c.length - 1]); return c; });

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const hist: Msg[] = [...msgs, { role: "user", text }];
    setMsgs([...hist, { role: "assistant", text: "" }]);
    setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: hist.filter((m) => m.text).map((m) => ({ role: m.role, content: m.text })), filters, page: PAGE[path] ?? "executive", sessionId: sid.current }),
      });
      const reader = res.body!.getReader(), dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop()!;
        for (const l of lines) {
          if (!l.trim()) continue;
          const e = JSON.parse(l);
          if (e.type === "text") patch((m) => ({ ...m, text: m.text + e.text }));
          else if (e.type === "tool") patch((m) => ({ ...m, tools: [...(m.tools ?? []), e.name] }));
          else if (e.type === "table") patch((m) => ({ ...m, tables: [...(m.tables ?? []), { columns: e.columns, rows: e.rows }] }));
          else if (e.type === "action") patch((m) => ({ ...m, actions: [...(m.actions ?? []), e.action] }));
          else if (e.type === "error") patch((m) => ({ ...m, error: e.message }));
        }
      }
    } catch (err: any) {
      patch((m) => ({ ...m, error: err.message }));
    } finally { setBusy(false); }
  }

  const describe = (a: Action) => {
    const f = Object.entries(a.filters).map(([k, v]) => `${k}: ${v}`);
    if (a.client) f.push(`klien: ${a.client}`);
    if (a.page) f.push(`halaman: ${a.page}`);
    return f.join(", ") || (a.reset ? "reset filter" : "tanpa perubahan");
  };

  return (
    <aside aria-hidden={!aiOpen} className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col bg-white shadow-2xl transition-transform duration-300 ${aiOpen ? "translate-x-0" : "translate-x-full"}`}>
      <div className="flex items-center gap-2 bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-4 text-white">
        <Sparkles size={18} /><h2 className="mr-auto font-bold">Tanya AI</h2>
        <button aria-label="Tutup" onClick={() => setAiOpen(false)}><X size={18} /></button>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto bg-[#F3F0FF] p-4">
        {!msgs.length && (
          <div className="space-y-3">
            <p className="text-sm text-violet-700">Tanyakan apa saja tentang data kampanye, atau minta saya menampilkan filter tertentu di dashboard.</p>
            {CHIPS.map((c) => (
              <button key={c} onClick={() => send(c)} className="block w-full rounded-2xl bg-white p-3 text-left text-sm font-semibold text-[#2E0F66] shadow-sm hover:bg-violet-50">{c}</button>
            ))}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div className={`max-w-[92%] space-y-2 rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-[#5B21B6] text-white" : "bg-white text-[#2E1065] shadow-sm"}`}>
              {m.role === "assistant" && !m.text && !m.error && (
                <div className="flex items-center gap-2 text-violet-500"><Loader2 size={14} className="animate-spin" />{TOOL_LABEL[m.tools?.at(-1) ?? ""] ?? "Berpikir"}…</div>
              )}
              {m.text && <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>}
              {m.tables?.map((t, j) => (
                <div key={j} className="overflow-x-auto rounded-xl border border-violet-100">
                  <table className="w-full text-xs">
                    <thead className="bg-violet-50 text-violet-700"><tr>{t.columns.map((c) => <th key={c} className="px-2 py-1.5 text-left font-semibold">{c}</th>)}</tr></thead>
                    <tbody>{t.rows.map((r, k) => <tr key={k} className="border-t border-violet-50">{t.columns.map((c) => <td key={c} className="px-2 py-1.5 tabular-nums">{cell(r[c])}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              ))}
              {m.actions?.map((a, j) => (
                <button key={j} onClick={() => apply(a)} className="w-full rounded-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2 text-xs font-bold text-white">
                  Terapkan ke dashboard ({describe(a)})
                </button>
              ))}
              {m.error && <p className="rounded-xl bg-[#FEE2E2] p-2 text-xs text-[#DC2626]">{m.error}</p>}
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-violet-100 bg-white p-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} disabled={busy} placeholder="Ketik pertanyaan…" aria-label="Pertanyaan untuk AI"
          className="flex-1 rounded-full bg-violet-50 px-4 py-2.5 text-sm outline-none placeholder:text-violet-400" />
        <button disabled={busy || !input.trim()} aria-label="Kirim" className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#5B21B6] to-[#7C3AED] text-white disabled:opacity-50"><Send size={16} /></button>
      </form>
    </aside>
  );
}
