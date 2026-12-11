"use client";
import { Badge, Bars, Card, Donut, Kpi, State, Table, dec, full, useData } from "@/components/ui";

const GREEN = "#059669", RED = "#DC2626";
export default function Benchmark() {
  const { data: d, error } = useData<any>("benchmark");
  if (!d) return <State error={error} />;
  const up = d.gap >= 0;
  const cats = ["Tinggi", "Sedang", "Rendah"].map((n) => d.cats.find((c: any) => c.name === n) ?? { name: n, value: 0 });
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi primary label="ROI Benchmark" value={dec(d.bench)} />
        <Kpi label="ROI Gap vs Benchmark" value={`${dec(d.gap)}%`} badge={<Badge ok={up}>{up ? "Di atas target" : "Di bawah target"}</Badge>} />
        <Kpi label="Cost per Click (CPC)" value={dec(d.cpc)} />
        <Kpi label="Cost per Conversion" value={dec(d.cpconv)} />
      </div>
      <Card title="Ringkasan channel">
        <Table rows={d.channels} cols={[
          { key: "channel", label: "Channel_Used" }, { key: "clicks", label: "Total Klik", right: true, fmt: full },
          { key: "cost", label: "Total Biaya", right: true, fmt: full }, { key: "roi", label: "Rata-rata ROI", right: true, fmt: (v) => dec(v, 3) },
          { key: "cpc", label: "Biaya per Klik", right: true, fmt: (v) => dec(v) },
        ]} />
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="ROI Gap vs Benchmark (%) per Campaign Type">
          <Bars data={d.gapByType} x="name" y="gap" fmt={(v) => `${dec(v, 1)}%`} colorBy={(r) => (r.gap >= 0 ? GREEN : RED)} />
        </Card>
        <Card title="Cost per Conversion per Campaign Type"><Bars horizontal data={d.cpconvByType} x="name" y="cpconv" fmt={(v) => dec(v, 0)} /></Card>
        <Card title="Cost per Click per Channel"><Bars horizontal data={d.channels} x="channel" y="cpc" fmt={(v) => dec(v, 1)} /></Card>
        <Card title="Distribusi ROI Category"><Donut data={cats} colors={["#5B21B6", "#A78BFA", "#DDD6FE"]} /></Card>
      </div>
    </div>
  );
}
