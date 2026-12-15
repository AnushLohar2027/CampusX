-- 004_attendance.sql
-- One attendance_sessions row per lecture; one attendance_records row per student per lecture.

CREATE TABLE attendance_sessions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  course_offering_id uuid NOT NULL,
  academic_year_id   uuid NOT NULL,
  semester_id        uuid NOT NULL,
  session_date       date NOT NULL,
  session_no         smallint NOT NULL DEFAULT 1,        -- 2nd lecture of the same subject on a day = 2
  -- OPEN = teacher may edit. LOCKED = changes need an approved correction. CANCELLED = ignored in %.
  status             text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','LOCKED','CANCELLED')),
  created_by         uuid NOT NULL,
  locked_at          timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, course_offering_id, session_date, session_no),
  UNIQUE (institution_id, id),
  -- Year and term must match the offering (PDF validation rule, enforced by the database).
  FOREIGN KEY (institution_id, course_offering_id, academic_year_id, semester_id)
    REFERENCES course_offerings (institution_id, id, academic_year_id, semester_id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);

CREATE TABLE attendance_records (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  session_id     uuid NOT NULL,
  enrollment_id  uuid NOT NULL,
  status         text NOT NULL CHECK (status IN ('PRESENT','ABSENT','LEAVE')),
  marked_by      uuid NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  -- Prevents duplicate attendance for the same student in the same lecture.
  UNIQUE (institution_id, session_id, enrollment_id),
  FOREIGN KEY (institution_id, session_id) REFERENCES attendance_sessions (institution_id, id) ON DELETE CASCADE,
  FOREIGN KEY (institution_id, enrollment_id) REFERENCES student_enrollments (institution_id, id),
  FOREIGN KEY (institution_id, marked_by) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_att_records_enrollment ON attendance_records (institution_id, enrollment_id);

-- Attendance % per student per subject. Cancelled lectures are excluded.
-- ASSUMPTION: only PRESENT counts as attended (LEAVE does not). Change here if the college differs.
-- The 75% limit lives in institution_settings; the backend compares against it.
CREATE VIEW v_attendance_summary AS
SELECT
  s.institution_id,
  r.enrollment_id,
  s.course_offering_id,
  count(*)                                         AS total_sessions,
  count(*) FILTER (WHERE r.status = 'PRESENT')     AS present_sessions,
  round(100.0 * count(*) FILTER (WHERE r.status = 'PRESENT') / count(*), 2) AS attendance_percent
FROM attendance_sessions s
JOIN attendance_records r
  ON r.session_id = s.id AND r.institution_id = s.institution_id
WHERE s.status <> 'CANCELLED'
GROUP BY s.institution_id, r.enrollment_id, s.course_offering_id;

SELECT attach_updated_at_triggers();
