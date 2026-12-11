import { NextRequest } from "next/server";
import { runAgent } from "@/lib/agent";
import { q } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { messages = [], filters = {}, page = "executive", sessionId = "" } = await req.json();
  const last = String(messages.at(-1)?.content ?? "").slice(0, 1000);
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (o: object) => ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        if (!last.trim()) throw new Error("Pertanyaan kosong.");
        const r = await runAgent(messages, filters, page, send);
        await q(`INSERT INTO ai_chat_logs (session_id,user_prompt,tool_used,generated_sql,ai_response) VALUES ($1,$2,$3,$4,$5)`,
          [String(sessionId).slice(0, 64), last, r.tools, r.sql ?? null, r.answer]).catch(() => {});
      } catch (e: any) {
        send({ type: "error", message: e.message ?? "Terjadi kesalahan." });
      } finally { ctrl.close(); }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
}
