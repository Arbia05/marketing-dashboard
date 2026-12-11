import { NextRequest, NextResponse } from "next/server";
import { q, getOptions } from "@/lib/db";
import { Filters, where } from "@/lib/filters";

export const dynamic = "force-dynamic";

const AGG = `SUM(clicks) clicks, SUM(acquisition_cost) cost, AVG(conversion_rate) conv, AVG(roi) roi,
  SUM(impressions) impressions, COUNT(*) campaigns`;
const SEG = `campaign_type || ' - ' || channel_used`;

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const view = p.get("view") ?? "exec";
  const f: Filters = { quarter: p.get("quarter") || undefined, company: p.get("company") || undefined,
    type: p.get("type") || undefined, location: p.get("location") || undefined };
  try {
    if (view === "options") return NextResponse.json(await getOptions());
    const W = where(f);
    const run = (sql: string, params = W.params) => q(sql, params);
    const t = "FROM fact_campaign";

    if (view === "exec") {
      const [kpi, trend, byType, byChannel, tree, clients] = await Promise.all([
        run(`SELECT ${AGG} ${t} ${W.sql}`),
        run(`SELECT to_char(date,'YYYY-MM') m, ${AGG} ${t} ${W.sql} GROUP BY 1 ORDER BY 1`),
        run(`SELECT campaign_type name, SUM(clicks) clicks ${t} ${W.sql} GROUP BY 1 ORDER BY 2 DESC`),
        run(`SELECT channel_used name, SUM(acquisition_cost) value ${t} ${W.sql} GROUP BY 1 ORDER BY 2 DESC`),
        run(`SELECT ${SEG} name, SUM(impressions) size ${t} ${W.sql} GROUP BY 1 ORDER BY 2 DESC`),
        run(`SELECT company, COUNT(*) campaigns, SUM(clicks) clicks, SUM(acquisition_cost) cost, AVG(roi) roi
             ${t} ${W.sql} GROUP BY 1 ORDER BY 3 DESC`),
      ]);
      return NextResponse.json({ kpi: kpi[0], trend, byType, byChannel, tree, clients });
    }

    if (view === "campaign") {
      const [clicks, combo, trend, cost] = await Promise.all([
        run(`SELECT ${SEG} name, SUM(clicks) clicks ${t} ${W.sql} GROUP BY 1 ORDER BY 2 DESC LIMIT 12`),
        run(`SELECT campaign_type name, AVG(engagement_score) engagement, AVG(roi) roi ${t} ${W.sql} GROUP BY 1 ORDER BY 1`),
        run(`SELECT to_char(date,'YYYY-MM') m, SUM(impressions) impressions ${t} ${W.sql} GROUP BY 1 ORDER BY 1`),
        run(`SELECT company name, SUM(acquisition_cost) cost ${t} ${W.sql} GROUP BY 1 ORDER BY 2 DESC`),
      ]);
      return NextResponse.json({ clicks, combo, trend, cost });
    }

    if (view === "client") {
      const client = p.get("client");
      if (!client) return NextResponse.json({ error: "Pilih klien terlebih dahulu." }, { status: 400 });
      const C = where({ ...f, company: client });
      const off = Math.max(0, Number(p.get("offset") ?? 0) | 0);
      const [kpi, trend, byType, rows] = await Promise.all([
        q(`SELECT ${AGG} ${t} ${C.sql}`, C.params),
        q(`SELECT to_char(date,'YYYY-MM') m, SUM(impressions) impressions ${t} ${C.sql} GROUP BY 1 ORDER BY 1`, C.params),
        q(`SELECT campaign_type name, SUM(clicks) clicks ${t} ${C.sql} GROUP BY 1 ORDER BY 2 DESC`, C.params),
        q(`SELECT date::text date, campaign_id, campaign_type, location, impressions, clicks, acquisition_cost, roi
           ${t} ${C.sql} ORDER BY date DESC, campaign_id LIMIT 15 OFFSET ${off}`, C.params),
      ]);
      return NextResponse.json({ client, kpi: kpi[0], trend, byType, rows });
    }

    if (view === "benchmark") {
      const B = where(f, ["type"]); // ROI Benchmark = CALCULATE(AVERAGE(ROI), ALL(DimCampaign))
      const [bench, kpi, channels, byType, cats] = await Promise.all([
        q(`SELECT AVG(roi) bench ${t} ${B.sql}`, B.params),
        run(`SELECT AVG(roi) roi, SUM(acquisition_cost)/NULLIF(SUM(clicks),0) cpc,
             SUM(acquisition_cost)/NULLIF(SUM(clicks*conversion_rate),0) cpconv ${t} ${W.sql}`),
        run(`SELECT channel_used channel, SUM(clicks) clicks, SUM(acquisition_cost) cost, AVG(roi) roi,
             SUM(acquisition_cost)/NULLIF(SUM(clicks),0) cpc ${t} ${W.sql} GROUP BY 1 ORDER BY 1`),
        run(`SELECT campaign_type name, AVG(roi) roi,
             SUM(acquisition_cost)/NULLIF(SUM(clicks*conversion_rate),0) cpconv ${t} ${W.sql} GROUP BY 1 ORDER BY 1`),
        run(`SELECT roi_category name, COUNT(*) value ${t} ${W.sql} GROUP BY 1`),
      ]);
      const b = bench[0].bench as number;
      const gap = (r: number) => (b ? ((r - b) / b) * 100 : 0);
      return NextResponse.json({
        bench: b, roi: kpi[0].roi, gap: gap(kpi[0].roi), cpc: kpi[0].cpc, cpconv: kpi[0].cpconv, channels,
        gapByType: byType.map((r: any) => ({ name: r.name, gap: gap(r.roi) })),
        cpconvByType: byType.map((r: any) => ({ name: r.name, cpconv: r.cpconv })),
        cats,
      });
    }
    return NextResponse.json({ error: "view tidak dikenal" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Kesalahan server" }, { status: 500 });
  }
}
