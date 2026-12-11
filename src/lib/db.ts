import { Pool, types } from "pg";

types.setTypeParser(20, Number);   // bigint
types.setTypeParser(1700, Number); // numeric

const g = globalThis as any;
const make = (url?: string) => {
  if (!url) throw new Error("DATABASE_URL belum diatur di environment variables.");
  return new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10000 });
};
export const pool = () => (g.__pool ??= make(process.env.DATABASE_URL));
const roPool = () => (g.__roPool ??= make(process.env.DATABASE_URL_READONLY || process.env.DATABASE_URL));

export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> {
  return (await pool().query(text, params)).rows;
}

/** Eksekusi SQL buatan AI: transaksi READ ONLY + timeout 5 detik. */
export async function readOnlyQuery(text: string) {
  const c = await roPool().connect();
  try {
    await c.query("BEGIN READ ONLY");
    await c.query("SET LOCAL statement_timeout = 5000");
    const r = await c.query(text);
    return { columns: r.fields.map((f: any) => f.name as string), rows: r.rows as any[] };
  } finally {
    await c.query("ROLLBACK").catch(() => {});
    c.release();
  }
}

export type Opts = { quarters: string[]; companies: string[]; types: string[]; locations: string[]; channels: string[] };
export async function getOptions(): Promise<Opts> {
  if (g.__opts && Date.now() - g.__optsAt < 3600_000) return g.__opts;
  const col = async (c: string) => (await q(`SELECT DISTINCT ${c} v FROM fact_campaign ORDER BY 1`)).map((r) => r.v as string);
  const [quarters, companies, types, locations, channels] = await Promise.all(
    ["quarter", "company", "campaign_type", "location", "channel_used"].map(col)
  );
  g.__opts = { quarters, companies, types, locations, channels };
  g.__optsAt = Date.now();
  return g.__opts;
}
