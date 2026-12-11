export type Filters = { quarter?: string; company?: string; type?: string; location?: string };
export const FILTER_COLS: Record<keyof Filters, string> = {
  quarter: "quarter", company: "company", type: "campaign_type", location: "location",
};

/** Bangun klausa WHERE berparameter. `skip` = filter yang diabaikan (mis. benchmark mengabaikan campaign type). */
export function where(f: Filters, skip: (keyof Filters)[] = []) {
  const cl: string[] = [], params: any[] = [];
  (Object.keys(FILTER_COLS) as (keyof Filters)[]).forEach((k) => {
    if (f[k] && !skip.includes(k)) { params.push(f[k]); cl.push(`${FILTER_COLS[k]} = $${params.length}`); }
  });
  return { sql: cl.length ? "WHERE " + cl.join(" AND ") : "", params };
}
