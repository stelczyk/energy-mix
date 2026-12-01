# UK Energy Mix & EV Charging

![CI](https://github.com/stelczyk/energy-mix/actions/workflows/ci.yml/badge.svg)

Web app for EV drivers in Great Britain: how clean the grid is today and in the next two days,
the cleanest time to charge, and charger booking.

**Live demo:** https://energy-mix-frontend-cy5h.onrender.com
**API (Swagger):** https://energy-mix-ketn.onrender.com/swagger-ui.html

> Free hosting – the backend sleeps when idle, so the first visit may take about a minute
> (the page shows a "waking up" notice).

**Stack:** Java 21, Spring Boot 4, JPA, Flyway, PostgreSQL 18, Caffeine · React 19, TypeScript, Vite, Recharts ·
Neon, Render, GitHub Actions

## Features

- Energy mix for today, tomorrow and the day after (UK time), with the share of clean energy.
- Cleanest charging window (1–6 h) within tomorrow and the day after, shown on a forecast chart
  that starts from the current half-hour.
- Charger booking: day calendar with slots, the selected range highlighted,
  a warning before booking when it overlaps a taken slot, and "Book this window" prefill.
  Calendar colors: **grey** – booked by someone else, **blue** – your booking, **faded** – already past,
  **blue outline** – your current selection (red outline when it hits an unavailable slot).
- My reservations with cancelling and "Add to calendar" (`.ics`).
- Light / dark / system theme, responsive layout.

## Running locally

Requirements: Java 21, Node 24 and a running Docker (for the database and integration tests).

```bash
docker run -d -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:18-alpine

cd backend
./mvnw spring-boot:run # http://localhost:8080

# in a second terminal
cd frontend
npm install && npm run dev   # http://localhost:5173
```
Tests: `./mvnw verify` (needs Docker) and `npm test`.

| Variable | Description |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL connection (backend), default: the local Docker database above |
| `CORS_ALLOWED_ORIGINS` | allowed frontend origins, default `http://localhost:5173` |
| `VITE_API_URL` | backend URL, set at frontend build time |

## Key decisions

- **UTC inside, UK time at the edges.** Days are grouped by `Europe/London` (BST-aware), booking times are entered
  in UK time and converted by the backend using an injected `Clock`; the UI always shows *UK time*.
- **Overlaps blocked by the database** – a PostgreSQL `EXCLUDE` constraint on `(charger, time range)` is race-free,
  unlike check-then-insert. Violation → `409 Conflict`. The calendar warns earlier, but the database decides.
- **Bookings:** 1–6 full hours, start on :00 or :30 (matches the API's half-hour slots, so the cleanest window
  can be booked in one click), not in the past.
- **Anonymous client id** (UUID in `localStorage`, `X-Client-Id` header) instead of accounts – enough for
  "my reservations", but identification, not security.
- **External API:** responses cached for 30 minutes (the forecast updates every half-hour), timeouts set
  with a margin for cold starts; failures return `503` with a readable message instead of hanging.
- **Missing data:** the forecast reaches only ~1.5–2 days, so the mix always returns three days and marks
  each as missing (`cleanPercentage: null`) or partial (`complete: false`); the charging window skips gaps in the data.
- **Config outside code** – env variables on both sides, CORS limited to configured origins.

## Tests

- **Backend (39):** unit tests with a fixed summer `Clock` (in winter UK time = UTC and time zone bugs would hide)
  for day grouping, partial data, the sliding window, the forecast and booking rules; web layer tests for validation
  and CORS; a cache test that fails if the API is called twice; **integration tests on real PostgreSQL
  (Testcontainers)** for the overlap constraint – H2 doesn't support it.
- **Frontend (20, Vitest + RTL):** tests act like a user (roles, labels, text) with only HTTP mocked –
  error messages, partial/missing days, UK time formatting, booking, calendar states and conflicts,
  `.ics` export, theme. Chart rendering itself is left to Recharts.

Everything runs on each push in GitHub Actions.
