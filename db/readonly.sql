-- Jalankan di Neon SQL Editor SETELAH seed. Ganti password lalu buat connection string
-- baru dengan user ai_readonly -> isi ke DATABASE_URL_READONLY.
CREATE ROLE ai_readonly LOGIN PASSWORD 'GANTI_PASSWORD_KUAT';
GRANT USAGE ON SCHEMA public TO ai_readonly;
GRANT SELECT ON fact_campaign, ringkasan_channel TO ai_readonly;
ALTER ROLE ai_readonly SET statement_timeout = '5s';
