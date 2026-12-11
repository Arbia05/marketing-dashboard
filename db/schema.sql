-- Tabel fakta denormalisasi (gabungan FactCampaign + DimCampaign + DimLocation + DimAudience dari PBIX)
CREATE TABLE IF NOT EXISTS fact_campaign (
  campaign_id      INT PRIMARY KEY,
  company          TEXT NOT NULL,
  date             DATE NOT NULL,
  quarter          TEXT NOT NULL,          -- Q1..Q4 (tahun 2021)
  campaign_type    TEXT NOT NULL,
  channel_used     TEXT NOT NULL,
  location         TEXT NOT NULL,
  language         TEXT,
  target_audience  TEXT,
  customer_segment TEXT,
  duration_days    INT,
  impressions      BIGINT,
  clicks           BIGINT,
  acquisition_cost NUMERIC(14,2),
  conversion_rate  NUMERIC(5,2),           -- 0.01 = 1%
  roi              NUMERIC(6,2),
  engagement_score INT,
  roi_category     TEXT                    -- Rendah / Sedang / Tinggi
);
CREATE INDEX IF NOT EXISTS ix_fc_company  ON fact_campaign (company);
CREATE INDEX IF NOT EXISTS ix_fc_quarter  ON fact_campaign (quarter);
CREATE INDEX IF NOT EXISTS ix_fc_type     ON fact_campaign (campaign_type);
CREATE INDEX IF NOT EXISTS ix_fc_location ON fact_campaign (location);
CREATE INDEX IF NOT EXISTS ix_fc_date     ON fact_campaign (date);

CREATE OR REPLACE VIEW ringkasan_channel AS
SELECT channel_used,
       SUM(clicks)::bigint                                  AS total_klik,
       SUM(acquisition_cost)                                AS total_biaya,
       AVG(roi)                                             AS rata_rata_roi,
       SUM(acquisition_cost) / NULLIF(SUM(clicks), 0)       AS biaya_per_klik
FROM fact_campaign GROUP BY channel_used;

CREATE TABLE IF NOT EXISTS ai_chat_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id   TEXT,
  user_prompt  TEXT,
  tool_used    TEXT,
  generated_sql TEXT,
  ai_response  TEXT,
  created_at   TIMESTAMP DEFAULT now()
);
