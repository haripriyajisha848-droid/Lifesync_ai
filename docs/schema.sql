-- LifeSync AI — Stage 1 PostgreSQL Schema DDL
-- Compatible with PostgreSQL 14+ (SQLAlchemy models also run seamlessly on SQLite for local dev).

CREATE TABLE IF NOT EXISTS source_accounts (
    id              VARCHAR(36) PRIMARY KEY,
    platform        VARCHAR(32) NOT NULL UNIQUE, -- gmail | whatsapp | calendar | telegram | notes
    display_name    VARCHAR(100) NOT NULL,
    account_handle  VARCHAR(255) NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'sample', -- sample | connected | disconnected
    last_synced_at  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS labels (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(64) NOT NULL UNIQUE,
    color           VARCHAR(24) NOT NULL DEFAULT '#6366f1',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS conversations (
    id                  VARCHAR(36) PRIMARY KEY,
    source_account_id   VARCHAR(36) NOT NULL REFERENCES source_accounts(id) ON DELETE CASCADE,
    external_thread_id  VARCHAR(255),
    title               VARCHAR(255) NOT NULL,
    subtitle            VARCHAR(255),
    snippet             TEXT NOT NULL DEFAULT '',
    conversation_type   VARCHAR(32) NOT NULL DEFAULT 'chat', -- email | chat | event | note
    participants        JSONB NOT NULL DEFAULT '[]'::jsonb,
    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
    unread_count        INTEGER NOT NULL DEFAULT 0,
    is_pinned           BOOLEAN NOT NULL DEFAULT FALSE,
    is_starred          BOOLEAN NOT NULL DEFAULT FALSE,
    is_archived         BOOLEAN NOT NULL DEFAULT FALSE,
    last_message_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_source_account ON conversations(source_account_id);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message ON conversations(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_flags ON conversations(is_archived, is_pinned, is_starred);

CREATE TABLE IF NOT EXISTS conversation_labels (
    conversation_id VARCHAR(36) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    label_id        VARCHAR(36) NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
    PRIMARY KEY (conversation_id, label_id)
);

CREATE TABLE IF NOT EXISTS messages (
    id                  VARCHAR(36) PRIMARY KEY,
    conversation_id     VARCHAR(36) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    external_message_id VARCHAR(255),
    sender_name         VARCHAR(150) NOT NULL,
    sender_handle       VARCHAR(255) NOT NULL,
    direction           VARCHAR(16) NOT NULL DEFAULT 'inbound', -- inbound | outbound | system
    subject             VARCHAR(255),
    body                TEXT NOT NULL,
    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb, -- headers, attachments, event fields, origin tag
    is_read             BOOLEAN NOT NULL DEFAULT TRUE,
    sent_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, sent_at ASC);
CREATE INDEX IF NOT EXISTS idx_messages_sent_at ON messages(sent_at DESC);
