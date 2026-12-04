## Definition of Done

A backlog item is Done when:
- [ ] Code is committed with a descriptive message
- [ ] It runs locally per the relevant lecture's Code Walkthrough
- [ ] It does not break previously-passing verification steps
- [ ] New setup steps are documented here

## Process

Inkwell follows an incremental process: one lecture, one increment.
See docs/BACKLOG.md for the current product backlog.

## Getting Started

### Prerequisites
- Node.js >= 22 (see `server/package.json`'s `engines` field)
- Docker (for local PostgreSQL)

### Database

```bash
docker run --name inkwell-postgres \
  -e POSTGRES_USER=inkwell \
  -e POSTGRES_PASSWORD=inkwell \
  -e POSTGRES_DB=inkwell_dev \
  -p 5432:5432 \
  -d postgres:16
```

Already created this container once? Use `docker start inkwell-postgres` instead.

### Server

```bash
cd server
npm install
cp .env.example .env   # DATABASE_URL="postgresql://inkwell:inkwell@localhost:5432/inkwell_dev"
npx prisma migrate deploy
npm run dev
# → Inkwell API listening on port 4000 (or 3000 when run from workspace root)
```

### Client

```bash
cd client
npm install
npm run dev
# → Local: http://localhost:5173
```

### Unified Workspace Run (Single Process)

```bash
npm install
npm run dev
# → Serves built client and API on http://localhost:3000
```

### Running the Tests

The integration tests run against a separate `inkwell_test` database (never the dev one), created once:

```bash
docker exec inkwell-postgres psql -U inkwell -d inkwell_dev -c "CREATE DATABASE inkwell_test;"
cd server && DATABASE_URL="postgresql://inkwell:inkwell@localhost:5432/inkwell_test" npx prisma migrate deploy
```

```bash
cd server && npm test         # Jest: unit + integration
cd client && npx vitest run   # Vitest: component tests
npx playwright test           # Playwright: E2E + axe-core accessibility
```
