-- 006_content_and_events.sql
-- Study material, notices and the events board.

CREATE TABLE study_materials (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  course_offering_id uuid NOT NULL,
  file_asset_id      uuid NOT NULL,
  title              text NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (institution_id, course_offering_id) REFERENCES course_offerings (institution_id, id),
  FOREIGN KEY (institution_id, file_asset_id) REFERENCES file_assets (institution_id, id)
);

-- A notice targets the whole college, one department, or one division.
CREATE TABLE notices (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id   uuid NOT NULL REFERENCES institutions(id),
  title            text NOT NULL,
  body             text NOT NULL,
  target_scope     text NOT NULL CHECK (target_scope IN ('COLLEGE','DEPARTMENT','CLASS')),
  department_id    uuid,
  class_section_id uuid,
  created_by       uuid NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  -- The target columns must agree with the scope.
  CHECK (
    (target_scope = 'COLLEGE'    AND department_id IS NULL     AND class_section_id IS NULL) OR
    (target_scope = 'DEPARTMENT' AND department_id IS NOT NULL AND class_section_id IS NULL) OR
    (target_scope = 'CLASS'      AND class_section_id IS NOT NULL)
  ),
  FOREIGN KEY (institution_id, department_id) REFERENCES departments (institution_id, id),
  FOREIGN KEY (institution_id, class_section_id) REFERENCES class_sections (institution_id, id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);

-- College events: what, when, where. department_id NULL = open to the whole college.
CREATE TABLE events (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id   uuid NOT NULL REFERENCES institutions(id),
  title            text NOT NULL,
  description      text,
  location         text,
  starts_at        timestamptz NOT NULL,
  ends_at          timestamptz NOT NULL,
  registration_url text,
  department_id    uuid,
  is_cancelled     boolean NOT NULL DEFAULT false,
  created_by       uuid NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at >= starts_at),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, department_id) REFERENCES departments (institution_id, id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_events_start ON events (institution_id, starts_at);

-- The board columns. Status is computed from the clock, so nobody has to move events by hand.
CREATE VIEW v_events AS
SELECT e.*,
  CASE
    WHEN e.is_cancelled        THEN 'CANCELLED'
    WHEN now() < e.starts_at   THEN 'UPCOMING'
    WHEN now() <= e.ends_at    THEN 'ONGOING'
    ELSE 'COMPLETED'
  END AS status
FROM events e;

SELECT attach_updated_at_triggers();
