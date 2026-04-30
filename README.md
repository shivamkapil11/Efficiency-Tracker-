# Executive Efficiency Tracker

The best efficiency tracker for executives who want one clear daily operating system: capture the day, protect deep work, reduce low-value meetings, and review what actually moved the week.

Executive Efficiency Tracker is a local-first fullstack web app built around Peter Drucker's practical time-audit logic. It turns daily notes into structured time blocks, tracks deep work and meeting load, and gives you a sharp dashboard for daily and weekly decisions.

## What It Does

- Starts clean from May 1, 2026, with blank real-tracking days.
- Captures daily time blocks manually or from a raw day note.
- Groups work through Drucker-style actions: `keep`, `offload`, and `stop`.
- Shows dashboard KPIs for deep focus, output score, meetings, and energy.
- Saves quick dashboard brief pointers for any chosen date without opening the full daily log.
- Uses a built-in calendar picker for dashboard and quick-brief date selection.
- Persists goals and settings locally.
- Uses mock parsing by default, with the backend shaped for a future LLM adapter.

## Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion
- Backend: FastAPI, SQLAlchemy 2.0 async, SQLite, Pydantic
- Storage: local SQLite database

## Project Structure

```text
backend/
  app/
    api/          FastAPI routes
    core/         app configuration
    db/           async database session setup
    models/       SQLAlchemy models
    schemas/      Pydantic request/response models
    services/     parsing, analytics, seed logic
  tests/          backend API tests

frontend/
  src/
    components/   shared UI components
    pages/        dashboard, tracker, goals, focus, energy, review, settings
    lib/          frontend utilities
  public/         static assets
```

## Local Setup

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Open:

```text
http://127.0.0.1:5173
```

The Vite dev server proxies `/api` to FastAPI on port `8000`.

## API

Core endpoints:

- `POST /api/v1/logs/submit`
- `GET /api/v1/logs/{date}`
- `PATCH /api/v1/logs/{date}/brief`
- `GET /api/v1/dashboard/stats?date=YYYY-MM-DD`
- `GET /api/v1/compare?anchor_date=YYYY-MM-DD&period=week`
- `GET /api/v1/goals`
- `POST /api/v1/goals`
- `PATCH /api/v1/goals/{goal_id}`
- `GET /api/v1/settings`
- `PUT /api/v1/settings`

## Tests

```bash
cd backend
source .venv/bin/activate
python -m pytest -q
```

```bash
cd frontend
npm run build
```

## Privacy

This repo intentionally ignores local runtime data:

- SQLite databases
- `.env` files
- build output
- dependencies
- local editor and OS files

The app is designed to run locally. Your daily logs stay in your local SQLite database unless you choose to deploy or share them.
