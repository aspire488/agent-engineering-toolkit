CREATE TABLE items (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  sku        TEXT    NOT NULL UNIQUE CHECK (length(sku) BETWEEN 1 AND 40),
  quantity   INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  location   TEXT    NOT NULL DEFAULT '' CHECK (length(location) <= 100),
  updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX items_name_idx ON items (name COLLATE NOCASE);
