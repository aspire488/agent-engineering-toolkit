# Dashboard: Fern & Fable sales (SAMPLE data)

A compact analytics dashboard: KPI tiles, an SVG line chart (no chart library) and a sortable table, driven by SQL aggregates.

**All data is fictional.** `scripts/generate.js` produces about 4,300 orders for a made-up store from a seeded PRNG (mulberry32, seed 42, 180 days ending 2026-06-30). The same seed always gives identical rows. Replace the seed step with your own import to use real data.

## Architecture
- `scripts/generate.js`: products and the deterministic order generator. `scripts/seed.js`: writes them to SQLite (`npm run seed`, also auto-runs on first `npm start` if the DB is empty).
- `app.js`: `createServer(dbPath)`. KPIs, series and top products are single SQL aggregates over completed orders; money is integer cents.
- `db.js` + `migrations/`: numbered migrations tracked in `schema_migrations`.
- `public/`: vanilla JS. Changing the date range refetches all three endpoints and ignores stale responses. The chart supports hover and arrow keys.
- `tests/`: recompute every figure in plain JS from the generator output and compare with the API.

## Requirements and commands
Node >= 22.5. On 22.5-22.12 set `NODE_OPTIONS=--experimental-sqlite`; unflagged from 22.13. Node 24.18 printed no ExperimentalWarning here.

```
npm run seed   # reset the database to the sample data
npm start      # http://localhost:3000
npm run dev
npm test
```

## API
All GET. `from` / `to` are inclusive `YYYY-MM-DD` dates and default to the full data range; invalid or reversed dates return 400.

| Path | Returns |
|---|---|
| `/api/range` | `{min, max}` dates present in the data |
| `/api/kpis` | `{revenue_cents, orders, units, aov_cents}` (completed orders only) |
| `/api/timeseries` | `{points:[{date, revenue_cents, orders}]}` per day |
| `/api/top-products?limit=10` | Products by revenue, limit 1-100 |

## Security notes and limitations
- Read-only, no authentication: put it behind your own auth if the data is not public. Queries are parameterised and dates strictly validated.
- Days with no orders are absent from the series (the chart connects neighbouring days).
- Timestamps are treated as UTC; there is no time-zone selector. Cancelled orders are excluded from every figure.
- Aggregates scan an indexed date range; fine for tens of thousands of rows, add summary tables beyond that.
