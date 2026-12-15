-- 009_audit_corrections_imports.sql
-- Audit trail, the correction-approval workflow, and bulk-import tracking.

-- Who changed what and when. Never store passwords or tokens in old_data/new_data.
CREATE TABLE audit_logs (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id      uuid NOT NULL REFERENCES institutions(id),
  actor_membership_id uuid,                      -- NULL = system job
  action              text NOT NULL,
  entity_type         text NOT NULL,
  entity_id           uuid,
  old_data            jsonb,
  new_data            jsonb,
  created_at          timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (institution_id, actor_membership_id) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_audit_entity ON audit_logs (institution_id, entity_type, entity_id);
CREATE INDEX idx_audit_time ON audit_logs (institution_id, created_at DESC);

-- Business rule from the PDF: after a session or assessment is LOCKED, the teacher requests a
-- correction and the HOD approves before the data changes. One table covers both cases.
CREATE TABLE correction_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  entity_type   text NOT NULL CHECK (entity_type IN ('ATTENDANCE_SESSION','MARK')),
  entity_id     uuid NOT NULL,
  proposed_data jsonb NOT NULL,                  -- the new values the teacher wants
  reason        text NOT NULL,
  status        text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  requested_by  uuid NOT NULL,
  decided_by    uuid,
  decided_at    timestamptz,
  decision_note text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'PENDING') = (decided_by IS NULL)),
  FOREIGN KEY (institution_id, requested_by) REFERENCES institution_memberships (institution_id, id),
  FOREIGN KEY (institution_id, decided_by) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_corrections_pending ON correction_requests (institution_id) WHERE status = 'PENDING';

-- One row per uploaded Excel/CSV (used by the Python import service).
CREATE TABLE import_batches (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  import_type    text NOT NULL CHECK (import_type IN ('STUDENTS','FACULTY','MARKS','ATTENDANCE')),
  file_name      text NOT NULL,
  status         text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','VALIDATED','COMMITTED','FAILED')),
  total_rows     integer NOT NULL DEFAULT 0,
  error_rows     integer NOT NULL DEFAULT 0,
  errors         jsonb NOT NULL DEFAULT '[]',    -- [{row: 4, message: "..."}] so the user can fix the sheet
  created_by     uuid NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);

SELECT attach_updated_at_triggers();
