# Comsue Gaming (`web_final`)

A Steam-inspired digital game storefront with rounded modern UI built using **React 19 + Vite 8 + Express 5 + SQLite + Stripe Checkout**.

> For full documentation, project structure, and API endpoints, see [../README.md](../README.md).

## Quick Start

```bash
npm install
cp .env.example .env   # Set STRIPE_SECRET_KEY=sk_test_...
npm run dev:all        # Starts Frontend (5173) and Backend (3000) together
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev:all` | Run Express (`--watch`) and Vite concurrently (`Ctrl+C` stops both) |
| `npm run dev` | Run Vite frontend dev server only |
| `npm run server` | Run Express + SQLite backend server only |
| `npm run build` | Build production frontend bundle to `dist/` |
| `npm start` | Start production server (`node server.js` serving `/api` and `dist/`) |
| `npm run lint` | Run Oxlint static checks |
