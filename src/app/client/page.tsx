"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useDash } from "@/components/Shell";
import { Bars, Card, Kpi, State, Table, Trend, compact, dec, full, useData } from "@/components/ui";

export default function ClientDetail() {
  const { client, setClient, opts } = useDash();
  const router = useRouter();
  const [off, setOff] = useState(0);
  const { data: d, error } = useData<any>("client", { client, offset: off }, !!client);
  useEffect(() => { setOff(0); }, [client]);

  if (!client)
    return (
      <Card title="Pilih klien untuk melihat detailnya">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(opts?.companies ?? []).map((c) => (
            <button key={c} onClick={() => setClient(c)} className="rounded-2xl bg-violet-50 p-5 text-left font-bold text-[#2E0F66] transition hover:bg-violet-100">{c}</button>
          ))}
        </div>
      </Card>
    );
  if (!d) return <State error={error} />;
  const k = d.kpi, end = Math.min(off + 15, k.campaigns);
  return (
    <div className="space-y-5">
      <button onClick={() => { setClient(""); router.push("/"); }} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-violet-800 shadow-sm">
        <ArrowLeft size={16} /> Kembali ke ringkasan
      </button>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi primary label="Company" value={<span className="text-lg">{d.client}</span>} />
        <Kpi label="Total Campaigns" value={full(k.campaigns)} />
        <Kpi label="Total Impressions" value={compact(k.impressions)} />
        <Kpi label="Total Clicks" value={compact(k.clicks)} />
        <Kpi label="Rata-rata ROI" value={dec(k.roi)} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Tren Impressions per bulan"><Trend data={d.trend} y="impressions" label="Impressions" /></Card>
        <Card title="Clicks per Campaign Type"><Bars horizontal data={d.byType} x="name" y="clicks" /></Card>
      </div>
      <Card title="Rincian kampanye klien">
        <Table rows={d.rows} cols={[
          { key: "date", label: "Date" }, { key: "campaign_id", label: "Campaign_ID" }, { key: "campaign_type", label: "Campaign_Type" },
          { key: "location", label: "Location" }, { key: "impressions", label: "Impressions", right: true, fmt: full },
          { key: "clicks", label: "Clicks", right: true, fmt: full }, { key: "acquisition_cost", label: "Acquisition_Cost", right: true, fmt: full },
          { key: "roi", label: "ROI", right: true, fmt: (v) => dec(v) },
        ]} />
        <div className="mt-3 flex items-center justify-end gap-3 text-xs text-violet-600">
          {k.campaigns ? `${full(off + 1)}–${full(end)} dari ${full(k.campaigns)}` : "Tidak ada data untuk filter ini"}
          <button aria-label="Sebelumnya" disabled={off === 0} onClick={() => setOff(Math.max(0, off - 15))} className="rounded-full bg-violet-100 p-1.5 disabled:opacity-40"><ChevronLeft size={16} /></button>
          <button aria-label="Berikutnya" disabled={end >= k.campaigns} onClick={() => setOff(off + 15)} className="rounded-full bg-violet-100 p-1.5 disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
      </Card>
    </div>
  );
}
