CREATE TABLE IF NOT EXISTS shajara (
  id TEXT PRIMARY KEY,
  iz TEXT NOT NULL,            -- admin tokenining SHA-256 izi (tokenning oʻzi emas)
  ver INTEGER NOT NULL,
  jism BLOB NOT NULL,          -- shifrlangan shajara
  yaratildi INTEGER NOT NULL,
  yangilandi INTEGER NOT NULL
);
