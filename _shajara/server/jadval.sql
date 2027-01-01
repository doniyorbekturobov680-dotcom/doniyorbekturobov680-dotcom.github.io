CREATE TABLE IF NOT EXISTS shajara (
  id TEXT PRIMARY KEY,
  iz TEXT NOT NULL,            -- admin tokenining SHA-256 izi (tokenning oʻzi emas)
  ver INTEGER NOT NULL,
  jism BLOB NOT NULL,          -- shifrlangan shajara
  yaratildi INTEGER NOT NULL,
  yangilandi INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS yordamchi (
  id TEXT NOT NULL,            -- shajara
  n INTEGER NOT NULL,          -- kichik admin raqami
  iz TEXT NOT NULL,            -- uning tokenining SHA-256 izi
  PRIMARY KEY (id, n)
);
CREATE TABLE IF NOT EXISTS taklif (
  tid TEXT PRIMARY KEY,
  id TEXT NOT NULL,
  n INTEGER NOT NULL,
  holat INTEGER NOT NULL,      -- 0 kutmoqda, 1 koʻrib chiqildi
  jism BLOB,                   -- shifrlangan oʻzgarishlar, koʻrib chiqilgach oʻchadi
  javob BLOB,                  -- shifrlangan javob: nechtasi tasdiqlandi
  vaqt INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS taklif_id ON taklif (id, holat, vaqt);
