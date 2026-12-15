-- 005_assignments_and_assessments.sql
-- Assignments/activities (what students submit) and assessments (the mark columns).
-- Teachers create these per class and per division, with their own max marks.
-- Marks are typed in by the teacher; nothing is auto-graded.

CREATE TABLE file_assets (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  storage_key    text NOT NULL,                  -- path in private storage; never a public URL
  file_name      text NOT NULL,
  mime_type      text NOT NULL,
  size_bytes     bigint NOT NULL CHECK (size_bytes >= 0),
  uploaded_by    uuid NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, storage_key),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, uploaded_by) REFERENCES institution_memberships (institution_id, id)
);

CREATE TABLE assignments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  course_offering_id uuid NOT NULL,
  academic_year_id   uuid NOT NULL,
  semester_id        uuid NOT NULL,
  kind               text NOT NULL DEFAULT 'ASSIGNMENT' CHECK (kind IN ('ASSIGNMENT','ACTIVITY')),
  title              text NOT NULL,
  description        text,
  due_at             timestamptz NOT NULL,
  created_by         uuid NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, id),
  FOREIGN KEY (institution_id, course_offering_id, academic_year_id, semester_id)
    REFERENCES course_offerings (institution_id, id, academic_year_id, semester_id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_assignments_due ON assignments (institution_id, due_at);

-- Proof of submission: a timestamp that the student cannot edit.
CREATE TABLE submissions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES institutions(id),
  assignment_id  uuid NOT NULL,
  enrollment_id  uuid NOT NULL,
  file_asset_id  uuid NOT NULL,
  submitted_at   timestamptz NOT NULL DEFAULT now(),
  status         text NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED','LATE','RETURNED')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, assignment_id, enrollment_id),
  FOREIGN KEY (institution_id, assignment_id) REFERENCES assignments (institution_id, id) ON DELETE CASCADE,
  FOREIGN KEY (institution_id, enrollment_id) REFERENCES student_enrollments (institution_id, id),
  FOREIGN KEY (institution_id, file_asset_id) REFERENCES file_assets (institution_id, id)
);

-- One assessment = one COLUMN in the Excel-style marks grid (CIE test 1, Practical, Assignment 2 ...).
-- Teachers add as many columns as they need. Nothing about the number of tests is hard-coded.
CREATE TABLE assessments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id     uuid NOT NULL REFERENCES institutions(id),
  course_offering_id uuid NOT NULL,
  academic_year_id   uuid NOT NULL,
  semester_id        uuid NOT NULL,
  title              text NOT NULL,
  assessment_type    text NOT NULL CHECK (assessment_type IN ('CIE','PRACTICAL','ASSIGNMENT','OTHER')),
  max_marks          numeric(6,2) NOT NULL CHECK (max_marks > 0),
  assignment_id      uuid,                       -- optional: the assignment this column grades
  display_order      smallint NOT NULL DEFAULT 0,
  -- OPEN = teacher edits freely and students see marks at once. LOCKED = HOD-approved corrections only.
  status             text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','LOCKED')),
  created_by         uuid NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, id),
  UNIQUE (institution_id, course_offering_id, title),
  FOREIGN KEY (institution_id, course_offering_id, academic_year_id, semester_id)
    REFERENCES course_offerings (institution_id, id, academic_year_id, semester_id),
  FOREIGN KEY (institution_id, assignment_id) REFERENCES assignments (institution_id, id),
  FOREIGN KEY (institution_id, created_by) REFERENCES institution_memberships (institution_id, id)
);

-- One cell of the grid: one student's mark in one assessment.
CREATE TABLE marks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id  uuid NOT NULL REFERENCES institutions(id),
  assessment_id   uuid NOT NULL,
  enrollment_id   uuid NOT NULL,
  marks_obtained  numeric(6,2),                  -- NULL = not entered yet
  is_absent       boolean NOT NULL DEFAULT false,
  entered_by      uuid NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT (is_absent AND marks_obtained IS NOT NULL)),
  UNIQUE (institution_id, assessment_id, enrollment_id),   -- no duplicate marks
  FOREIGN KEY (institution_id, assessment_id) REFERENCES assessments (institution_id, id) ON DELETE CASCADE,
  FOREIGN KEY (institution_id, enrollment_id) REFERENCES student_enrollments (institution_id, id),
  FOREIGN KEY (institution_id, entered_by) REFERENCES institution_memberships (institution_id, id)
);
CREATE INDEX idx_marks_enrollment ON marks (institution_id, enrollment_id);

-- PDF rule: marks must be within the assessment limit. Enforced in the database so that
-- no code path (import, API, script) can store an invalid mark.
CREATE FUNCTION enforce_marks_within_max() RETURNS trigger AS $$
DECLARE max_m numeric;
BEGIN
  IF NEW.marks_obtained IS NULL THEN RETURN NEW; END IF;
  SELECT max_marks INTO max_m FROM assessments
   WHERE id = NEW.assessment_id AND institution_id = NEW.institution_id;
  IF NEW.marks_obtained < 0 OR NEW.marks_obtained > max_m THEN
    RAISE EXCEPTION 'marks_obtained % is outside 0..% for this assessment', NEW.marks_obtained, max_m
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_marks_within_max BEFORE INSERT OR UPDATE OF marks_obtained ON marks
  FOR EACH ROW EXECUTE FUNCTION enforce_marks_within_max();

SELECT attach_updated_at_triggers();
