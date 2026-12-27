# Stage 1 Architecture & Design Specification

## 1. Objective

Build the **foundation** of **LifeSync AI**: a unified, Beeper-inspired messaging inbox that consolidates sample data from **Gmail**, **WhatsApp**, **Calendar**, **Telegram**, and **Notes** in one searchable, persistent interface.

**Out of scope for Stage 1 (by design):** Live external API integrations (Stage 2), LLM/NLP extraction (Stage 3), evidence version history (Stage 4), conflict detection (Stage 5), dependency graphs (Stage 6), impact analysis (Stage 7), OR-Tools scheduling (Stage 8), vaccination reminders (Stage 9), and WhatsApp webhook automation (Stage 10).

## 2. Monorepo Folder Structure

```
Miniproject/
├── README.md
├── .gitignore
├── docker-compose.yml              # Optional PostgreSQL 16 + Redis 7
├── docs/
│   ├── STAGE1_ARCHITECTURE.md      # This document
│   └── schema.sql                  # PostgreSQL DDL schema
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   ├── app/
│   │   ├── main.py                 # FastAPI app, CORS, lifespan auto-seed
│   │   ├── config.py               # Environment config
│   │   ├── database.py             # SQLAlchemy 2.x session + engine
│   │   ├── models.py               # ORM models (SQLite & PostgreSQL compatible)
│   │   ├── schemas.py              # Pydantic v2 DTOs
│   │   ├── seed.py                 # Idempotent sample data seeder
│   │   └── routers/
│   │       ├── health.py
│   │       ├── sources.py
│   │       ├── labels.py
│   │       ├── conversations.py
│   │       └── search.py
│   └── tests/
│       ├── conftest.py
│       └── test_stage1_api.py
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    └── src/
        ├── types/inbox.ts
        ├── api/client.ts
        ├── utils/format.ts
        ├── components/
        │   ├── SourceSidebar.tsx
        │   ├── ConversationList.tsx
        │   ├── ConversationItem.tsx
        │   ├── ConversationPreview.tsx
        │   ├── MessageBubble.tsx
        │   ├── DetailsDrawer.tsx
        │   ├── ComposeModal.tsx
        │   ├── SourceBadge.tsx
        │   └── EmptyState.tsx
        └── App.tsx
```

## 3. Database Schema (ER Diagram)

```mermaid
erDiagram
    SOURCE_ACCOUNTS ||--o{ CONVERSATIONS : contains
    CONVERSATIONS ||--o{ MESSAGES : has
    CONVERSATIONS ||--o{ CONVERSATION_LABELS : tagged_with
    LABELS ||--o{ CONVERSATION_LABELS : applied_to

    SOURCE_ACCOUNTS {
        string id PK
        string platform UK
        string display_name
        string account_handle
        string status
        datetime last_synced_at
        datetime created_at
    }

    CONVERSATIONS {
        string id PK
        string source_account_id FK
        string external_thread_id
        string title
        string subtitle
        text snippet
        string conversation_type
        json participants
        json metadata
        int unread_count
        bool is_pinned
        bool is_starred
        bool is_archived
        datetime last_message_at
        datetime created_at
        datetime updated_at
    }

    MESSAGES {
        string id PK
        string conversation_id FK
        string external_message_id
        string sender_name
        string sender_handle
        string direction
        string subject
        text body
        json metadata
        bool is_read
        datetime sent_at
        datetime created_at
    }

    LABELS {
        string id PK
        string name UK
        string color
        datetime created_at
    }

    CONVERSATION_LABELS {
        string conversation_id PK
        string label_id PK
    }
```

### Design notes for forward compatibility
- Every conversation and message retains `external_thread_id` / `external_message_id` and `metadata` (`JSONB` on PostgreSQL, `JSON` on SQLite) so **Stage 2** can store real Gmail/Calendar/WhatsApp identifiers without schema breakage.
- Messages are append-only inside Stage 1 so **Stage 4** can link `evidence_references` directly to `messages.id`.
- Calendar items are stored as `conversation_type = "event"` with structured `metadata` (`start_time`, `end_time`, `location`, `attendees`, `status`).

## 4. Unified Inbox UI Design (Three-Column Layout)

1. **Left Column — `SourceSidebar`** (~232px, collapsible drawer on mobile)
   - LifeSync AI brand header & Stage 1 indicator pill
   - Smart views: **All Inbox**, **Unread**, **Starred**, **Pinned**, **Archived**
   - Connected sources (**Sample** badge): **Gmail**, **WhatsApp**, **Calendar**, **Telegram**, **Notes** with unread count pills
   - Custom **Labels** filter section + inline create label button
   - Bottom utility bar: Compose button, Theme toggle (Dark / Light)
2. **Middle Column — `ConversationList`** (~340px)
   - Header showing active view/platform + conversation count + Compose shortcut
   - Debounced cross-platform **Search** input (`Ctrl+K` / `/`) with clear button
   - Quick filter chips: `All`, `Unread`, `Pinned`
   - Scrollable `ConversationItem` list with pinned section divider, source icon badge, avatar/initials, relative timestamp, unread dot, message snippet, label pills
3. **Right Column — `ConversationPreview` + optional `DetailsDrawer`** (flex-1)
   - Sticky thread header with title, source badge, participant summary, action buttons (`Mark read/unread`, `Pin`, `Star`, `Archive`, `Labels menu`, `Details`)
   - Adaptive `MessageBubble` rendering:
     - **Email (Gmail):** Card layout with `From`, `To`, `Subject`, timestamp, and attachment chips
     - **Chat (WhatsApp / Telegram):** Directional chat bubbles with sender name, ticks/direction, and timestamp
     - **Event (Calendar):** Structured event card displaying date/time, location, organizer, attendees, and description
     - **Note (Notes):** Clean document block with markdown-friendly line breaks & checklist styling
   - Bottom **Composer** to persist new messages/notes (never fake/no-op)
   - Toggleable **DetailsDrawer** displaying participants, assigned labels, and raw source provenance metadata (clearly noting that Stage 3–4 will add AI extraction & evidence tracking)

## 5. REST API Contract (`/api/v1`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Service status, stage, and DB connectivity check |
| `GET` | `/api/v1/sources` | All source accounts with conversation & unread counts |
| `GET` | `/api/v1/labels` | List all labels with usage counts |
| `POST` | `/api/v1/labels` | Create a new custom label |
| `DELETE` | `/api/v1/labels/{label_id}` | Delete a custom label |
| `GET` | `/api/v1/conversations` | List conversations (`source`, `filter`, `label_id`, `q`, `include_archived`) |
| `POST` | `/api/v1/conversations` | Create a new conversation/note/sample message with initial message |
| `GET` | `/api/v1/conversations/{id}` | Get full conversation details with ordered messages |
| `PATCH` | `/api/v1/conversations/{id}` | Update `is_pinned`, `is_starred`, `is_archived`, `unread_count`, `mark_read`, `title`, `label_ids` |
| `DELETE` | `/api/v1/conversations/{id}` | Delete a conversation and its messages |
| `POST` | `/api/v1/conversations/{id}/messages` | Append a new message to a conversation |
| `GET` | `/api/v1/search` | Cross-platform search across conversation titles, snippets, senders, labels, and message bodies |

## 6. Component Responsibilities & Team Ownership (Stage 1)

| Member | Role | Stage 1 Deliverables |
| --- | --- | --- |
| **Abdiel** | Data model & architecture | Unified conversation/message JSON structure, forward-compatible metadata shape for Stage 3–4 |
| **Abinayashree** | Frontend UI/UX | Three-column unified inbox, source sidebar, search, message preview, details drawer, compose modal, responsive theme |
| **Haripriya** | Backend & persistence | FastAPI APIs, SQLAlchemy/PostgreSQL schema, idempotent seed datasets, pytest suite, Docker setup |

## 7. Stage 1 Sample Datasets

16 realistic conversations across 5 platforms:
- **Gmail (4):** Final-year project submission deadline, advisor review feedback, IEEE paper camera-ready notice, hackathon schedule confirmation.
- **WhatsApp (4):** Project review postponement update (28 Dec → 30 Dec), team coordination chat, AI lab reschedule notice, family pediatrician appointment chat.
- **Calendar (3):** Team Weekly Meeting (28 Dec), Project Review Meeting (28 Dec), Final Demo Rehearsal (30 Dec).
- **Telegram (2):** AI Research Study Group digest, Campus Placement Drive reminder.
- **Notes (3):** Stage 1 Architecture Checklist, Demo Preparation Notes, Baby Vaccination Reference Checklist.
