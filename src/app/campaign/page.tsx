"use client";
import { Bars, Card, Combo, State, Trend, useData } from "@/components/ui";

export default function Campaign() {
  const { data: d, error } = useData<any>("campaign");
  if (!d) return <State error={error} />;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Clicks per kampanye (tipe - kanal), 12 teratas"><Bars horizontal data={d.clicks} x="name" y="clicks" /></Card>
      <Card title="Engagement Score vs ROI per Campaign Type"><Combo data={d.combo} /></Card>
      <Card title="Impressions per bulan"><Trend column data={d.trend} y="impressions" label="Impressions" /></Card>
      <Card title="Acquisition Cost per klien"><Bars horizontal data={d.cost} x="name" y="cost" /></Card>
    </div>
  );
}
