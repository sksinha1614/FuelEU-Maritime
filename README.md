# FuelEU Maritime Compliance Platform

A full-stack application for monitoring and managing compliance with **EU Regulation 2023/1805 (FuelEU Maritime)** — tracking GHG intensity, compliance balance, banking (Article 20), and pooling (Article 21).

## Architecture

Both frontend and backend follow **Hexagonal Architecture (Ports & Adapters)**:

```
src/
  core/
    domain/        # Entities, value objects (no framework deps)
    application/   # Use cases / business logic
    ports/         # Interfaces (inbound & outbound)
  adapters/
    inbound/       # HTTP controllers (backend) / React UI (frontend)
    outbound/      # PostgreSQL repos (backend) / API clients (frontend)
    infrastructure/
  shared/          # Constants, utilities
```

**Key principle:** Core has zero dependencies on frameworks. Express, Prisma, and React live only in adapters.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, TailwindCSS 4, Recharts |
| Backend | Node.js, Express 5, TypeScript, Prisma 5 |
| Database | PostgreSQL 16 |
| Testing | Jest + Supertest (backend), Vitest + Testing Library (frontend) |

## Setup & Run

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ running on localhost

### Backend

```bash
cd backend
npm install

# Configure database connection
cp .env.example .env  # Edit DATABASE_URL if needed

# Run migrations and seed
npx prisma migrate dev
npx ts-node --compiler-options '{"types":["node"],"lib":["ES2020"]}' prisma/seed.ts

# Start dev server (port 3001)
npm run dev
```

### Frontend

```bash
cd frontend
npm install

# Start dev server (port 5173, proxies /api to backend)
npm run dev
```

Open http://localhost:5173 in your browser.

## Testing

```bash
# Backend (13 unit tests)
cd backend && npm test

# Frontend (14 unit + component tests)
cd frontend && npm test
```

## API Endpoints

### Routes
- `GET /routes` — List all routes (filters: vesselType, fuelType, year)
- `POST /routes/:routeId/baseline` — Set a route as baseline
- `GET /routes/comparison` — Compare routes against baseline

### Compliance
- `GET /compliance/cb?shipId=&year=` — Compute compliance balance
- `GET /compliance/adjusted-cb?year=` — Get adjusted CB (with banking)

### Banking
- `GET /banking/records?shipId=` — Get bank records
- `POST /banking/bank` — Bank positive CB surplus
- `POST /banking/apply` — Apply banked surplus to deficit

### Pooling
- `POST /pools` — Create pool with greedy allocation

## Key Formulas

From FuelEU Annex IV:

- **Target (2025):** 89.3368 gCO2eq/MJ (2% below 91.16 reference)
- **Energy (MJ):** fuelConsumption (t) x 41,000 MJ/t
- **Compliance Balance:** (Target - Actual GHG Intensity) x Energy
- **Positive CB = Surplus, Negative CB = Deficit**

## Dashboard Tabs

1. **Routes** — View/filter routes, set baseline
2. **Compare** — Baseline vs other routes with chart and compliance flags
3. **Banking** — Compute CB, bank surplus, apply to deficits
4. **Pooling** — Select ships, validate pool sum, greedy surplus allocation

## Sample API Response

```json
// GET /compliance/cb?shipId=R002&year=2025
{
  "shipId": "R002",
  "year": 2025,
  "ghgIntensity": 88,
  "fuelConsumption": 4800,
  "energyMJ": 196800000,
  "target": 89.3368,
  "cb": 263082240
}
```
