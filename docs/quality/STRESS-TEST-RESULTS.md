# Stress Test Results — Inkwell

## Purpose

Per Workshop 21, `load-tests/feed-stress.k6.js` has no pass/fail threshold. Its purpose is to discover the breaking point and identify the first failing resource (API event loop/connections, database connection pool, or free-tier memory) before real traffic spikes occur.

> **Important:** Run stress tests **only** against `inkwell-staging` (never `inkwell-production`) and only on demand, since traffic counts toward Render's monthly free-tier bandwidth allowance.

## Command

```bash
docker run --rm -i -e BASE_URL=https://<your-staging-url> grafana/k6:latest run - < load-tests/feed-stress.k6.js
```

## Recorded Observations

| Date | Target Environment | Stages (VUs) | Breaking Point (VU Count) | P95 Latency at Peak | First Failing Resource / Notes |
|---|---|---|---|---|---|
| _TBD (after staging deploy)_ | `inkwell-staging` (Render Free) | `20 → 100 → 300 → 0` (30s each) | _Record VU count where errors first appear or latency degrades_ | _Record P95 ms_ | _Record observed bottleneck (e.g., Express connection handling, Postgres pool, or Render free-tier memory)_ |
