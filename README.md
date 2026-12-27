# LifeSync AI — Stage 1: Unified Inbox

An Evidence-Aware Intelligent Personal Life Management System, built **incrementally**.

> **Current Stage:** **Stage 1 — Unified Messaging Interface** (Beeper-inspired, sample datasets, zero AI extraction yet).  
> Stage 2 (live Gmail / Calendar / WhatsApp APIs) is intentionally **not** started until Stage 1 is tested and approved.

## Features Implemented (Stage 1)

- **Three-column unified inbox** (inspired by Beeper, with original **LifeSync AI** branding):
  1. **Source Sidebar** — All Inbox, Unread, Starred, Pinned, Archived, platform filters (**Gmail**, **WhatsApp**, **Calendar**, **Telegram**, **Notes**), custom **Labels**, live unread counts, and Light/Dark theme toggle.
  2. **Conversation List** — Real-time cross-platform search, filter tabs, source badges, unread indicators, pinned/starred badges, snippet preview, and timestamps.
  3. **Conversation Preview** — Full message thread adapted by platform (email headers, chat bubbles, calendar event metadata card, structured notes), inline composer to store new messages/notes, and a **Source Details Drawer** displaying raw provenance metadata ready for Stages 3–4.
- **Persistent Storage** — FastAPI + SQLAlchemy 2.x backend backed by SQLite out of the box (zero setup) and **100% PostgreSQL-compatible** (`DATABASE_URL` + `docs/schema.sql` + `docker-compose.yml`).
- **Full CRUD & Organization** — Create new notes or sample messages, reply inside threads, mark read/unread, pin/unpin, star/unstar, archive/unarchive, add/remove labels, and search across senders, subjects, message bodies, and labels.
- **Keyboard Shortcuts** — `/` or `Ctrl+K` (focus search), `J`/`K` (next/previous conversation), `U` (toggle unread), `P` (pin), `S` (star), `E` (archive), `I` (toggle details drawer), `N` (new note/message).
- **Automated Tests** — Backend `pytest` suite covering health, sources, seeding idempotency, filtering, search, labels, conversation updates, and message creation.

## Quick Start

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API base URL: `http://localhost:8000/api/v1`
- Interactive OpenAPI docs: `http://localhost:8000/docs`
- SQLite database file (`backend/lifesync.db`) is automatically created and seeded on first startup.

To run backend tests:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (React + TypeScript + Tailwind CSS)

```powershell
cd frontend
npm install
npm run dev
```

- App URL: `http://localhost:5173`
- Proxies `/api` requests automatically to `http://localhost:8000`.

### 3. Optional: PostgreSQL + Redis via Docker

```powershell
docker compose up -d
```

Then copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to your PostgreSQL connection string.

## Documentation

- [Stage 1 Architecture, Schema & API Spec](docs/STAGE1_ARCHITECTURE.md)
- [PostgreSQL Schema DDL](docs/schema.sql)

## Roadmap

- **Stage 1** ✅ Unified inbox with sample datasets (Gmail, WhatsApp, Calendar, Telegram, Notes)
- **Stage 2** ⏳ Connect real data sources (Gmail, Google Calendar, Notes, WhatsApp Business Cloud API forwarding)
- **Stage 3** ⏳ Intelligent text extraction & normalization
- **Stage 4** ⏳ Evidence-aware commitments & historical version tracking
- **Stage 5** ⏳ Conflict detection & explainable reconciliation
- **Stage 6** ⏳ Dynamic dependency graph (React Flow)
- **Stage 7** ⏳ Cascading impact analysis
- **Stage 8** ⏳ Constraint-aware alternative scheduling (Google OR-Tools)
- **Stage 9** ⏳ Newborn vaccination reminder module
- **Stage 10** ⏳ Final WhatsApp intelligence & end-to-end integration
