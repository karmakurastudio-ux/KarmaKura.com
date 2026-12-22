-- Karmakura production schema (Cloudflare D1 / SQLite).
-- Timestamps are ISO-8601 UTC strings. Indexes are deliberately minimal: on D1 every
-- index entry counts as an extra row written, and the free tier allows 100k writes/day.

CREATE TABLE users (
  id                   TEXT PRIMARY KEY,
  email                TEXT NOT NULL UNIQUE,            -- stored lower-cased
  name                 TEXT,
  avatar_url           TEXT,
  auth_provider        TEXT NOT NULL CHECK (auth_provider IN ('google', 'otp')),
  tier                 TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'paid')),
  ai_credits_remaining INTEGER NOT NULL DEFAULT 0 CHECK (ai_credits_remaining >= 0),
  created_at           TEXT NOT NULL,
  updated_at           TEXT NOT NULL
);

CREATE TABLE sessions (
  id         TEXT PRIMARY KEY,                           -- random 256-bit token (hex)
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- One live code per email (PRIMARY KEY => upsert on re-request). Only a keyed SHA-256 hash is stored.
CREATE TABLE otp_codes (
  email      TEXT PRIMARY KEY,
  code_hash  TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE readings (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chamber     TEXT NOT NULL,
  input_json  TEXT NOT NULL,
  output_text TEXT NOT NULL,
  source      TEXT NOT NULL CHECK (source IN ('formula', 'ai')),
  created_at  TEXT NOT NULL
);
-- Serves both "recent readings for a user" (AI context) and the GDPR delete.
CREATE INDEX idx_readings_user_created ON readings(user_id, created_at DESC);

CREATE TABLE diplomas (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  snapshot_json TEXT NOT NULL,
  created_at    TEXT NOT NULL
);
CREATE INDEX idx_diplomas_user ON diplomas(user_id);
