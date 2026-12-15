-- 001_identity.sql
-- Who the users are, which college they belong to, and which roles they hold.
-- Design rules (from the CampusX database PDF):
--   * users and roles are GLOBAL tables; everything else belongs to one college via institution_id.
--   * UNIQUE (institution_id, id) is added to tenant tables so that child tables can use
--     COMPOSITE foreign keys (institution_id, x_id). That makes it impossible for a row of
--     college A to point at a row of college B.

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;    -- case-insensitive text, used for emails

-- Keeps updated_at correct automatically.
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attaches the trigger above to every table that has an updated_at column.
-- Each migration calls this at its end, so new tables are covered automatically.
CREATE OR REPLACE FUNCTION attach_updated_at_triggers() RETURNS void AS $$
DECLARE t text;
BEGIN
  FOR t IN
    SELECT c.table_name
    FROM information_schema.columns c
    JOIN information_schema.tables tb
      ON tb.table_schema = c.table_schema AND tb.table_name = c.table_name
    WHERE c.table_schema = 'public' AND c.column_name = 'updated_at'
      AND tb.table_type = 'BASE TABLE'
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%1$s_updated_at ON %1$I', t);
    EXECUTE format(
      'CREATE TRIGGER trg_%1$s_updated_at BEFORE UPDATE ON %1$I
       FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t);
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- One row per college. The MVP uses one college, but the column exists everywhere.
CREATE TABLE institutions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  code        text NOT NULL UNIQUE,
  status      text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Login identity. Global, so a person can later belong to more than one college.
CREATE TABLE users (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email                citext NOT NULL UNIQUE,
  full_name            text NOT NULL,
  password_hash        text,            -- Argon2id hash (set in stage 2). NULL until the invite is accepted.
  auth_subject         text UNIQUE,     -- reserved for an external auth provider (PDF column), unused for now
  is_active            boolean NOT NULL DEFAULT true,
  email_verified_at    timestamptz,
  must_change_password boolean NOT NULL DEFAULT false,
  last_login_at        timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

-- Lookup table: STUDENT, TEACHER, HOD, ADMIN (rows are inserted by the seed).
CREATE TABLE roles (
  id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code  text NOT NULL UNIQUE CHECK (code IN ('STUDENT','TEACHER','HOD','ADMIN'))
);

-- A user's membership in one college. Roles hang off the membership, not the user.
CREATE TABLE institution_memberships (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  user_id        uuid NOT NULL REFERENCES users(id),
  status         text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('INVITED','ACTIVE','SUSPENDED','LEFT')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, user_id),
  UNIQUE (institution_id, id)
);

-- A member can hold several roles (e.g. a Teacher who is also HOD).
CREATE TABLE membership_roles (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES institution_memberships(id) ON DELETE CASCADE,
  role_id       uuid NOT NULL REFERENCES roles(id),
  UNIQUE (membership_id, role_id)
);

-- Per-college settings, so rules are data and not hard-coded.
-- Example: key 'attendance_min_percent', value 75.
CREATE TABLE institution_settings (
  institution_id uuid NOT NULL REFERENCES institutions(id),
  key            text NOT NULL,
  value          jsonb NOT NULL,
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (institution_id, key)
);

SELECT attach_updated_at_triggers();
