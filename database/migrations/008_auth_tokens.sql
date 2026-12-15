-- 008_auth_tokens.sql
-- Support tables for login, OTP, forgot-password and sessions (used from stage 2).
-- Only HASHES are stored, never the raw OTP or token.

CREATE TABLE otp_codes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose     text NOT NULL CHECK (purpose IN ('LOGIN','PASSWORD_RESET','EMAIL_VERIFY','INVITE')),
  code_hash   text NOT NULL,
  expires_at  timestamptz NOT NULL,
  consumed_at timestamptz,
  attempts    smallint NOT NULL DEFAULT 0,       -- wrong guesses; the backend blocks after a limit
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_otp_lookup ON otp_codes (user_id, purpose, created_at DESC);

CREATE TABLE refresh_sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  text NOT NULL UNIQUE,
  expires_at  timestamptz NOT NULL,
  revoked_at  timestamptz,
  user_agent  text,
  ip_address  inet,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_user ON refresh_sessions (user_id);
