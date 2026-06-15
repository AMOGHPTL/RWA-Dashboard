# RWA Dashboard

A DefiLlama-style on-chain analytics dashboard for tokenized **Real World Assets (RWA)** — tracking issuers by TVL, holders, flows, chains, and categories. Data is sourced live from the [DeFiLlama API](https://defillama.com/docs/api) (free, no key required) with in-memory caching.

![RWA Dashboard — Overview page](images/dashboard-overview.png)

This is a monorepo with two parts:

```
RWA-dashboard/
├── backend/    Node.js + Express API (port 3001)
└── frontend/   React + Vite + TypeScript + Tailwind UI (port 5173)
```

The frontend proxies `/api` requests to the backend during development (see `frontend/vite.config.ts`).

## Tech stack

| | |
|---|---|
| **Backend** | Node.js (ESM), Express, node-fetch |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, React Router, Recharts |
| **Data** | DeFiLlama API with 5-minute in-memory cache |

## Getting started

Requires [Node.js](https://nodejs.org/) 18+.

### 1. Backend

```bash
cd backend
npm install
npm run dev      # starts on http://localhost:3001 (use `npm start` for production)
```

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev      # starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## Project layout

### Backend (`backend/src/`)
- `registry/tokens.js` — static registry of RWA issuers and deployments
- `services/defiLlama.js` — DeFiLlama API wrapper with caching
- `services/aggregator.js` — enriches issuers with live TVL, holders, and APY estimates
- `routes/` — API endpoints: overview, issuers, categories, chains

### Frontend (`frontend/src/`)
- `pages/` — Overview, Issuers, IssuerDetail, Categories, Chains
- `components/` — charts (TVL area, category pie, chain bar), issuer table, stat cards

## Build

```bash
cd frontend
npm run build    # outputs to frontend/dist/
```
