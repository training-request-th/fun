CREATE TABLE IF NOT EXISTS document_sequences (
  buddhist_year TEXT PRIMARY KEY,
  last_number INTEGER NOT NULL CHECK (last_number >= 0)
);
