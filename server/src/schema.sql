CREATE TABLE IF NOT EXISTS applications (
  id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company         TEXT NOT NULL,
  role            TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'applied'
                  CHECK (status IN ('applied', 'interview', 'offer', 'rejected')),
  match_score     INTEGER CHECK (match_score BETWEEN 0 AND 100),
  job_description TEXT,
  applied_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
