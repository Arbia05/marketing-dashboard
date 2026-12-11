"use client";
import { useRouter } from "next/navigation";
import { useDash } from "@/components/Shell";
import { Bars, Card, Donut, Kpi, State, Table, Tree, Trend, compact, dec, full, useData } from "@/components/ui";

export default function Executive() {
  const { data: d, error } = useData<any>("exec");
  const { setClient } = useDash();
  const router = useRouter();
  if (!d) return <State error={error} />;
  const k = d.kpi, s = (key: string) => d.trend.map((r: any) => r[key]);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Kpi primary label="Total Clicks" value={compact(k.clicks)} spark={s("clicks")} />
        <Kpi label="Total Acquisition Cost" value={compact(k.cost)} spark={s("cost")} />
        <Kpi label="Avg Conversion Rate" value={`${dec(k.conv * 100)}%`} spark={s("conv")} />
        <Kpi label="Average ROI" value={dec(k.roi)} spark={s("roi")} />
        <Kpi label="Total Impressions" value={compact(k.impressions)} spark={s("impressions")} />
        <Kpi label="Total Campaigns" value={full(k.campaigns)} spark={s("campaigns")} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Tren Impressions per bulan"><Trend data={d.trend} y="impressions" label="Impressions" /></Card>
        <Card title="Total Clicks per Campaign Type"><Bars horizontal data={d.byType} x="name" y="clicks" /></Card>
        <Card title="Komposisi Acquisition Cost per Channel"><Donut data={d.byChannel} /></Card>
        <Card title="Proporsi Impressions per segmen kampanye"><Tree data={d.tree} /></Card>
      </div>
      <Card title="Ringkasan klien (klik baris untuk melihat detail)">
        <Table onRow={(r) => { setClient(r.company); router.push("/client"); }} rows={d.clients} cols={[
          { key: "company", label: "Company" },
          { key: "campaigns", label: "Jumlah Campaign", right: true, fmt: full },
          { key: "clicks", label: "Clicks", right: true, fmt: full },
          { key: "cost", label: "Acquisition Cost", right: true, fmt: full },
          { key: "roi", label: "Avg ROI", right: true, fmt: (v) => dec(v) },
        ]} />
      </Card>
    </div>
  );
}
