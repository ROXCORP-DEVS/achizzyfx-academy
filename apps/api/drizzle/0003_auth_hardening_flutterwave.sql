-- Auth hardening: bound OTP guessing, and guarantee webhook grants are idempotent.
ALTER TABLE email_otps ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0;

-- Collapse any pre-existing webhook replay duplicates before enforcing uniqueness.
DELETE FROM entitlement_grants a
USING entitlement_grants b
WHERE a.external_ref IS NOT NULL
  AND a.external_ref = b.external_ref
  AND a.id > b.id;

CREATE UNIQUE INDEX IF NOT EXISTS idx_entitlement_grants_external_ref
  ON entitlement_grants (external_ref)
  WHERE external_ref IS NOT NULL;
