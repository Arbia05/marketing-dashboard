# Marketing Analytics Dashboard + Tanya AI (Kelompok 5)

Next.js 15 · Tailwind · Recharts · Neon PostgreSQL · Google Gemini (function calling) · Vercel

## Setup lokal
1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, isi `DATABASE_URL` (Neon, pooled) dan `GEMINI_API_KEY`
3. `npm run seed`  (membuat tabel + mengisi 200.000 baris dari PBIX)
4. (Opsional) jalankan `db/readonly.sql` di Neon SQL Editor, isi `DATABASE_URL_READONLY`
5. `npm run dev` lalu buka http://localhost:3000

## Deploy
Push ke GitHub, import di Vercel, isi Environment Variables yang sama dengan `.env.example`, lalu Deploy.
