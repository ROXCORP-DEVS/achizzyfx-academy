-- Phase 0: Identity bridge + email/password auth support
-- Adds Telegram user ID mapping, password auth, and email OTP verification.
--
-- NOTE ON THE PARTIAL INDEXES: `idx_users_telegram_user_id`, `idx_users_email_lower`
-- and `idx_email_otps_email_purpose` are deliberately absent from src/db/schema.ts.
-- Drizzle's snapshot format is a poor fit for `WHERE col IS NOT NULL` and
-- `WHERE LOWER(email)` predicates, and an object that is missing from a snapshot is
-- invisible to `drizzle-kit generate` — so keeping them out here means a future
-- `generate` will not try to drop them.

-- 1. Identity bridge columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_user_id BIGINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_linked BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_linked_at TIMESTAMPTZ;

-- 2. Unique index for bridge lookups (partial — only non-null values)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_telegram_user_id
  ON users (telegram_user_id)
  WHERE telegram_user_id IS NOT NULL;

-- 3. Unique index on lower(email) for case-insensitive lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower
  ON users (LOWER(email))
  WHERE email IS NOT NULL;

-- 4. Email OTPs table
CREATE TABLE IF NOT EXISTS email_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  purpose VARCHAR(30) NOT NULL,  -- 'REGISTER' | 'RESET_PASSWORD' | 'VERIFY_EMAIL' | 'LINK_TELEGRAM'
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- A partial index predicate must be IMMUTABLE, so the expiry filter cannot live
-- here — `NOW()` is STABLE and Postgres rejects the whole index with 42P17.
-- Filtering on used_at still keeps the index small for the hot lookup.
CREATE INDEX IF NOT EXISTS idx_email_otps_email_purpose
  ON email_otps (email, purpose)
  WHERE used_at IS NULL;

-- 5. Backfill telegram_user_id from existing telegram_chat_id.
-- The numeric guard keeps a stray non-numeric chat id from aborting the whole
-- migration (and therefore boot) inside drizzle's transaction.
UPDATE users
  SET telegram_user_id = CAST(telegram_chat_id AS BIGINT),
      telegram_linked = TRUE,
      telegram_linked_at = NOW()
  WHERE telegram_chat_id IS NOT NULL
    AND telegram_chat_id ~ '^[0-9]+$'
    AND telegram_user_id IS NULL;
