CREATE TABLE products (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL,
  category    TEXT    NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0)
);
-- One row per order, one product per order. Money is integer cents everywhere.
CREATE TABLE orders (
  id               INTEGER PRIMARY KEY,
  ordered_at       TEXT    NOT NULL,  -- 'YYYY-MM-DD HH:MM:SS' (UTC)
  product_id       INTEGER NOT NULL REFERENCES products (id),
  quantity         INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0),
  status           TEXT    NOT NULL CHECK (status IN ('completed', 'cancelled'))
);
CREATE INDEX orders_ordered_at_idx ON orders (ordered_at);
