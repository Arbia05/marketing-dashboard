import fs from "node:fs";
import zlib from "node:zlib";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL belum diisi di .env.local"); process.exit(1); }
const pool = new pg.Pool({ connectionString: url, max: 1 });

const COLS = [["campaign_id","int"],["company","text"],["date","date"],["quarter","text"],["campaign_type","text"],
  ["channel_used","text"],["location","text"],["language","text"],["target_audience","text"],["customer_segment","text"],
  ["duration_days","int"],["impressions","bigint"],["clicks","bigint"],["acquisition_cost","numeric"],
  ["conversion_rate","numeric"],["roi","numeric"],["engagement_score","int"],["roi_category","text"]];

const rows = zlib.gunzipSync(fs.readFileSync("data/campaign.csv.gz")).toString().trim().split("\n").slice(1).map(l => l.split(","));
console.log(`Membaca ${rows.length} baris...`);
await pool.query(fs.readFileSync("db/schema.sql", "utf8"));
await pool.query("TRUNCATE fact_campaign");
const ph = COLS.map(([, t], i) => `$${i + 1}::${t}[]`).join(",");
const sql = `INSERT INTO fact_campaign (${COLS.map(c => c[0]).join(",")}) SELECT * FROM unnest(${ph})`;
for (let i = 0; i < rows.length; i += 5000) {
  const chunk = rows.slice(i, i + 5000);
  await pool.query(sql, COLS.map((_, j) => chunk.map(r => r[j])));
  process.stdout.write(`\r${Math.min(i + 5000, rows.length)}/${rows.length}`);
}
const { rows: [k] } = await pool.query("SELECT COUNT(*) n, SUM(clicks) clicks, SUM(acquisition_cost) cost, AVG(roi) roi FROM fact_campaign");
console.log("\nSelesai:", k);
await pool.end();
